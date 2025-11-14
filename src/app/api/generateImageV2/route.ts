import faceSwap from '@/lib/(imageGen)/faceSwap';
import { generatePromptV2 } from '@/lib/(imageGenV2)/generatePromptV2';
import sendSegFaceImgV2 from '@/lib/(imageGenV2)/sendSegFaceImgV2';
import sendSegV2 from '@/lib/(imageGenV2)/sendSegV2';
import reframeSeg from '@/lib/reframeSeg';
import uploadImgToS3 from '@/lib/uploadImgToS3';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from '../auth/[...nextauth]/options';
import User from '@/models/user.model';
import sendGPT from '@/lib/(imageGenV2)/sendGPT';
import { generatePromptV2_Fast } from '@/lib/(imageGenV2_Fast)/generatePromptV2_Fast';

// CONFIGURABLE: Maximum processing time before lock expires (in minutes)
const MAX_PROCESSING_TIME_MINUTES = 3;

export async function POST(request: NextRequest) {
  let userId: string | null = null;
  let lockAcquired = false;

  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    userId = session?.user.id;

    const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
    if (request.headers.get("origin") !== allowedOrigin) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    const data = await request.json();

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    // Normalize undefined/null to false for isProcessing
    const isCurrentlyProcessing = user.isProcessing === true;
    const processingStartedAt = user.processingStartedAt;

    // Check if lock is expired (stale lock detection)
    if (isCurrentlyProcessing && processingStartedAt) {
      const lockAge = Date.now() - new Date(processingStartedAt).getTime();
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
    } else if (isCurrentlyProcessing && !processingStartedAt) {
      // Lock exists but no timestamp - treat as stale
      console.warn(`Lock without timestamp detected for user ${userId}. Auto-releasing.`);
      await User.findByIdAndUpdate(userId, {
        isProcessing: false,
        processingStartedAt: null
      });
    }
    // If isProcessing is false/undefined/null, proceed normally (no lock exists)

    const hasFaceImage = !!(data.data.faceImage && data.data.faceImage.length > 0);
    const cost = hasFaceImage ? 4 : 3;

    if (user.credits < cost) {
      return NextResponse.json({
        success: false,
        message: "Not enough credits. Please buy credits"
      }, { status: 402 });
    }

    // Atomic lock acquisition with findOneAndUpdate
    // Match on: _id AND (isProcessing is false OR isProcessing doesn't exist OR isProcessing is null)
    const lockedUser = await User.findOneAndUpdate(
      {
        _id: userId,
        $or: [
          { isProcessing: false },
          { isProcessing: { $exists: false } },
          { isProcessing: null }
        ]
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

    // Wrap ALL processing in try/finally
    try {
      const res = await generatePromptV2(data);
      // const res = await generatePromptV2_Fast(data);
      const reply = res.prompt;
      // console.log("This is the reply: ", reply)
      const category = res.category;

      let bufferImg;
      if (hasFaceImage) {
        const faceImage = data.data.faceImage;
        const res = await sendSegFaceImgV2(data, reply);
        bufferImg = await faceSwap({ bufferImage: res, faceImage });
      } else {
        bufferImg = await sendSegV2(data, reply);
        // bufferImg = await sendGPT(data, reply);
      }

      const aspectRatio = data.data.aspectRatio;
      const quality = "standard";
      const generatedImg = aspectRatio === "16:9"
        ? await reframeSeg({ bufferImg, aspectRatio, quality })
        : bufferImg;

      const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({ generatedImg });
      const uploadedImgUrl = { originalImageUrl, compressedImageUrl };

      // Success: deduct credits and clear lock
      await User.findByIdAndUpdate(userId, {
        $inc: { credits: -cost },
        isProcessing: false,
        processingStartedAt: null
      });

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