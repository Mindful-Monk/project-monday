import { generatePrompt } from '@/lib/(imageGen)/generatePrompt';
import sendSeg from '@/lib/(imageGen)/sendSeg'
import uploadImgToS3 from '@/lib/uploadImgToS3';
import User from '@/models/user.model';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from '../auth/[...nextauth]/options';
import path from 'path';
import sharp from 'sharp';

// CONFIGURABLE: Maximum processing time before lock expires (in minutes)
const MAX_PROCESSING_TIME_MINUTES = 2;

export async function POST(request: NextRequest) {
    let userId: string | null = null;
    let lockAcquired = false;

    try {
        // Check session first
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
        }

        userId = session?.user.id;

        // Validate origin
        const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
        if (request.headers.get("origin") !== allowedOrigin) {
            return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
        }

        // Parse request body
        const { data } = await request.json();

        // Get user
        const user = await User.findById(userId);
        if (!user) {
            return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
        }

        // Check if lock is expired (stale lock detection)
        if (user.isProcessing && user.processingStartedAt) {
            const lockAge = Date.now() - new Date(user.processingStartedAt).getTime();
            const maxLockAge = MAX_PROCESSING_TIME_MINUTES * 60 * 1000;

            if (lockAge > maxLockAge) {
                console.warn(`Stale lock detected for user ${userId}. Auto-releasing.`);
                // Release stale lock
                await User.findByIdAndUpdate(userId, {
                    isProcessing: false,
                    processingStartedAt: null
                });
            } else {
                return NextResponse.json({
                    success: false,
                    message: "Please wait for your current request to complete before submitting another one"
                }, { status: 429 });
            }
        } else if (user.isProcessing) {
            // Lock exists but no timestamp - treat as stale
            console.warn(`Lock without timestamp detected for user ${userId}. Auto-releasing.`);
            await User.findByIdAndUpdate(userId, {
                isProcessing: false,
                processingStartedAt: null
            });
        }


        if (user.subscriptionStatus === 'expired') {
            return NextResponse.json({ success: false, message: "Subscription expired. Please renew." }, { status: 403 });
        }

        const DAILY_LIMIT = parseInt(process.env.DAILY_IMAGE_EDIT_LIMIT || "5");

        async function checkUsageLimit(user: any) {
            const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
            const lastReset = user.usageLastResetDate
                ? user.usageLastResetDate.toISOString().slice(0, 10)
                : null;

            // Reset daily counter if new day
            if (lastReset !== today) {
                user.imageEditUsed = 0;
                user.usageLastResetDate = new Date();
            }

            const now = new Date();
            const resetAt = new Date();
            resetAt.setUTCHours(24, 0, 0, 0); // midnight UTC, adjust if needed
            const diffMs = resetAt.getTime() - now.getTime();
            const hours = Math.floor(diffMs / (1000 * 60 * 60));
            const mins = Math.floor((diffMs / (1000 * 60)) % 60);

            // Case 1: User still within free daily limit
            if (user.imageEditUsed < DAILY_LIMIT) {
                return { success: true, type: 'free' };
            }

            // Case 2: Daily free limit reached, use Subscription Credits first
            if (user.subscriptionCredits > 0) {
                return {
                    success: true,
                    type: 'subscription',
                    message: "Daily limit reached, used 1 subscription credit."
                };
            }

            // Case 3: Daily free limit reached, user has purchased credits
            if (user.credits > 0) {
                return {
                    success: true,
                    type: 'credit',
                    message: "Free limit reached, used 1 purchased credit instead."
                };
            }

            return {
                success: false,
                error: `Your daily limit resets in ${hours}h ${mins}m, or upgrade plan to continue`,
            };
        }

        const usage = await checkUsageLimit(user);
        if (!usage.success) {
            return NextResponse.json(usage, { status: 403 });
        }


        // Check if already processing
        if (user.isProcessing) {
            return NextResponse.json({
                success: false,
                message: "Please wait for your current request to complete before submitting another one"
            }, { status: 429 });
        }
        //Atomic lock acquisition with findOneAndUpdate
        const lockedUser = await User.findOneAndUpdate(
            {
                _id: userId,
                isProcessing: false // Only acquire if not already processing
            },
            {
                isProcessing: true,
                processingStartedAt: new Date()
            },
            { new: true }
        );

        if (!lockedUser) {
            // Another request beat us to it
            return NextResponse.json({
                success: false,
                message: "Another request is already being processed"
            }, { status: 429 });
        }

        lockAcquired = true;

        try {
            const res = await generatePrompt({ data });
            const reply = res.prompt;
            const category = res.category;
            const aspectRatio = data.aspectRatio;

            let generatedImg = await sendSeg({ data }, reply);

            // Apply watermark if free usage
            if (usage.type === 'free') {
                try {
                    const logoPath = path.join(process.cwd(), 'public', 'watermark.webp');
                    const imageMetadata = await sharp(generatedImg).metadata();
                    const width = imageMetadata.width || 1024;
                    const height = imageMetadata.height || 1024;

                    const logoWidth = Math.round(width * 0.10); // 15% width
                    const padding = 30;

                    const resizedLogo = await sharp(logoPath)
                        .resize({ width: logoWidth })
                        .toBuffer();

                    const logoHeight = (await sharp(resizedLogo).metadata()).height || logoWidth;

                    generatedImg = await sharp(generatedImg)
                        .composite([{
                            input: resizedLogo,
                            top: Math.max(0, height - logoHeight - padding),
                            left: Math.max(0, width - logoWidth - padding)
                        }])
                        .toBuffer();

                } catch (watermarkError) {
                    console.error("Failed to apply watermark, proceeding with original:", watermarkError);
                }
            }
            const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({ generatedImg });
            const uploadedImgUrl = { originalImageUrl, compressedImageUrl };


            // Update user usage/credits and release lock
            const updateQuery: any = {
                $set: {
                    isProcessing: false,
                    processingStartedAt: null
                }
            };

            if (usage.type === 'subscription') {
                updateQuery.$inc = { subscriptionCredits: -1 };
            } else if (usage.type === 'credit') {
                updateQuery.$inc = { credits: -1 };
            } else {
                updateQuery.$inc = { imageEditUsed: 1 };
            }

            await User.findByIdAndUpdate(userId, updateQuery);

            lockAcquired = false; // Mark as released

            return NextResponse.json({
                success: true,
                res: uploadedImgUrl,
                category: category
            }, { status: 200 });

        } catch (processingError) {
            console.error("Processing error:", processingError);
            // Credits NOT deducted on failure
            throw processingError;
        }

    } catch (error) {
        console.error("Image generation error:", error);
        return NextResponse.json({
            success: false,
            message: "Internal server error. Please try again",
        }, { status: 500 });
    } finally {
        // GUARANTEED lock release in finally block
        if (lockAcquired && userId) {
            try {
                await User.findByIdAndUpdate(userId, {
                    isProcessing: false,
                    processingStartedAt: null
                });
                console.log(`Lock released for user ${userId}`);
            } catch (unlockError) {
                console.error(`CRITICAL: Failed to release lock for user ${userId}:`, unlockError);
                // Consider sending an alert here (email, Sentry, etc.)
            }
        }
    }
}