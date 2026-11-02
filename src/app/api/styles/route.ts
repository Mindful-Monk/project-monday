import { withDatabaseTransaction } from '@/lib/databaseTransaction';
import dbConnect from "@/dbConnect/dbConnect";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";
import Style from "@/models/style.model";
import User from "@/models/user.model";
import uploadImgToS3 from "@/lib/uploadImgToS3";
import mongoose from "mongoose";
import { ownedUploadUrls } from '@/lib/uploadService';
import { ProjectError } from '@/lib/projectService';

const PAGE_SIZE = 24;

/** Style limit per subscription plan */
const PLAN_STYLE_LIMITS: Record<string, number> = {
    Free: 1,
    Basic: 1,
    Plus: 3,
    Pro: 6,
};

/**
 * GET /api/styles?tab=mine|community&page=1
 */
export async function GET(request: Request) {
    try {
        await dbConnect();

        const session = await getServerSession(authOptions);
        const userId = session?.user.id;

        if (!userId) {
            return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
        }

        const userObjectId = new mongoose.Types.ObjectId(userId);
        const { searchParams } = new URL(request.url);
        const tab = searchParams.get("tab") ?? "mine";
        const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
        const skip = (page - 1) * PAGE_SIZE;

        let styles: any[];
        let total: number;

        if (tab === "community") {
            const matchStage = { isPublic: true, creatorId: { $ne: userObjectId } };

            const [result, countResult] = await Promise.all([
                Style.aggregate([
                    { $match: matchStage },
                    {
                        $addFields: {
                            isFavorited: {
                                $in: [userObjectId, { $ifNull: ["$likedBy", []] }],
                            },
                        },
                    },
                    { $sort: { isFavorited: -1, createdAt: -1 } },
                    { $skip: skip },
                    { $limit: PAGE_SIZE },
                    { $project: { likedBy: 0 } },
                ]),
                Style.countDocuments(matchStage),
            ]);

            styles = result;
            total = countResult;
        } else {
            const query = { creatorId: userObjectId };
            const [rawStyles, count] = await Promise.all([
                Style.find(query).sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).lean(),
                Style.countDocuments(query),
            ]);

            styles = rawStyles.map((s: any) => {
                const { likedBy, ...rest } = s;
                return {
                    ...rest,
                    isFavorited: Array.isArray(likedBy)
                        ? likedBy.some((id: mongoose.Types.ObjectId) => id.equals(userObjectId))
                        : false,
                };
            });
            total = count;
        }

        return NextResponse.json({
            success: true,
            data: styles,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / PAGE_SIZE),
                totalItems: total,
            },
        });
    } catch (error) {
        console.error("GET /api/styles error:", error);
        return NextResponse.json({ success: false, message: "Failed to fetch styles" }, { status: 500 });
    }
}

/** Cost in purchased credits per style creation */
const STYLE_CREDIT_COST = 5;

/**
 * POST /api/styles
 * Body: { name, description, images (base64 data URIs, 3-6), isPublic, tags, category }
 *
 * Free/Basic: max 1 style · Plus: max 3 · Pro: max 6
 * Costs 5 purchased credits — checked before upload, deducted after save.
 */
export async function POST(request: Request) {
    try {
        await dbConnect();

        const session = await getServerSession(authOptions);
        const userId = session?.user?.id;
        if (!userId) {
            return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
        }

        const body = await request.json();
        const { name, description, images, isPublic, tags, category } = body as {
            name: string;
            description: string;
            images: string[];
            isPublic: boolean;
            tags: string[];
            category: string;
        };

        if (!name?.trim()) {
            return NextResponse.json({ success: false, message: "Style name is required" }, { status: 400 });
        }
        if (!description?.trim()) {
            return NextResponse.json({ success: false, message: "Style description is required" }, { status: 400 });
        }
        if (!Array.isArray(images) || images.length < 3 || images.length > 6) {
            return NextResponse.json(
                { success: false, message: "Upload between 3 and 6 images" },
                { status: 400 }
            );
        }
        const savedUrls = images.filter(image => typeof image === 'string' && image.startsWith('https://'));
        try { await ownedUploadUrls(userId, savedUrls, 5 * 1024 * 1024); }
        catch (error) { if (error instanceof ProjectError) return NextResponse.json({ success: false, message: error.message }, { status: error.status }); throw error; }

        // ── Plan-based style limit ─────────────────────────────────────────────
        const user = await User.findById(userId);
        if (!user) {
            return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
        }
        const plan: string = user.subscriptionPlan || "Free";
        const limit = PLAN_STYLE_LIMITS[plan] ?? 1;
        const existingCount = await Style.countDocuments({ creatorId: new mongoose.Types.ObjectId(userId) });
        if (existingCount >= limit) {
            return NextResponse.json({
                success: false,
                message: `Your ${plan} plan allows up to ${limit} style${limit === 1 ? "" : "s"}. Upgrade to create more.`,
                limitReached: true,
                limit,
                plan,
            }, { status: 403 });
        }

        // ── Credit check (5 credits required) ──────────────────────────────
        if ((user.credits ?? 0) < STYLE_CREDIT_COST) {
            return NextResponse.json({
                success: false,
                message: `Creating a style costs ${STYLE_CREDIT_COST} credits. You currently have ${user.credits ?? 0} credits. Please purchase more credits to continue.`,
                insufficientCredits: true,
                required: STYLE_CREDIT_COST,
                available: user.credits ?? 0,
            }, { status: 402 });
        }

        // Upload all images to S3 in parallel
        const uploadResults = await Promise.all(
            images.map(async (dataUri) => {
                if (savedUrls.includes(dataUri)) return dataUri;
                const [, base64] = dataUri.split(",");
                const buffer = Buffer.from(base64, "base64");
                const result = await uploadImgToS3({ generatedImg: buffer, userId });
                return result.compressedImageUrl || result.originalImageUrl;
            })
        );

        const previewUrl = uploadResults[0];

        const newStyle = new Style({
            creatorId: new mongoose.Types.ObjectId(userId),
            name: name.trim(),
            description: description.trim(),
            allImages: uploadResults,
            previewUrl,
            isPublic: Boolean(isPublic),
            tags: Array.isArray(tags) ? tags.slice(0, 6) : [],
            category: category ?? "other",
        });

        return await withDatabaseTransaction(async billingSession => {
            const current = await User.findById(userId).session(billingSession);
            if (!current) throw new ProjectError('User not found', 404);
            const currentPlan = current.subscriptionPlan || 'Free';
            const currentLimit = PLAN_STYLE_LIMITS[currentPlan] ?? 1;
            if (await Style.countDocuments({ creatorId: new mongoose.Types.ObjectId(userId) }).session(billingSession) >= currentLimit) throw new ProjectError('Your saved style limit has been reached.', 403);
            if ((current.credits || 0) < STYLE_CREDIT_COST) throw new ProjectError('Not enough purchased credits to create this style.', 402);
            await User.updateOne({ _id: userId }, { $inc: { credits: -STYLE_CREDIT_COST } }, { session: billingSession });
            // Build a fresh document on each transaction retry.
            const saved = new Style(newStyle.toObject());
            await saved.save({ session: billingSession });
            return NextResponse.json({ success: true, data: saved }, { status: 201 });
        });
    } catch (error: any) {
        if (error instanceof ProjectError) return NextResponse.json({ success: false, message: error.message }, { status: error.status });
        console.error("POST /api/styles error:", error);
        return NextResponse.json(
            { success: false, message: error.message ?? "Failed to create style" },
            { status: 500 }
        );
    }
}
