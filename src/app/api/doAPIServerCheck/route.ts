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

    const {cost} = await request.json();

    if (user.credits < cost) {
      return NextResponse.json({
        success: false,
        message: "Not enough credits. Please buy credits"
      }, { status: 402 });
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