import { inngest } from '@/inngest/client';
import convertBufferToPublicUrl from '@/lib/convertBufferToPublicUrl';
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/options';
import User from '@/models/user.model';

const cost = 2;

// CONFIGURABLE: Maximum processing time before lock expires (in minutes)
const MAX_PROCESSING_TIME_MINUTES = 2;

export async function POST(request: NextRequest) {
  let userId: string | null = null;
  let lockAcquired = false;

  try {
    // Check session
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
    const data = await request.json();

    // Get user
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

    if (user.subscriptionStatus === 'expired') {
      return NextResponse.json({
        success: false,
        message: "Subscription expired. Please renew your subscription"
      }, { status: 402 });
    }


    // Check if user has enough credits
    // Check if user has enough credits (Regular + Subscription)
    const totalCredits = (user.credits || 0) + (user.subscriptionCredits || 0);
    if (totalCredits < cost) {
      return NextResponse.json({
        success: false,
        message: "Not enough credits. Please buy credits"
      }, { status: 402 });
    }

    // --- FEATURE ACCESS CONTROL ---
    // Enforce restrictions for Basic plan users
    const userPlan = user.subscriptionPlan || 'Free';
    if (userPlan === 'Basic') {
      return NextResponse.json({
        success: false,
        message: "Plan Upgrade Required. Enhance Thumbnail feature is not available on the Basic plan.",
      }, { status: 403 });
    }
    // ----------------------------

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

    try {
      // Upload face image to S3 if present (to avoid large payload to Inngest)
      let faceImageUrl = data.data.faceImage;
      if (faceImageUrl && !faceImageUrl.startsWith('http')) {
        // Assuming base64
        const base64Data = faceImageUrl.replace(/^data:image\/\w+;base64,/, '');
        const bufferImg = Buffer.from(base64Data, 'base64');
        faceImageUrl = await convertBufferToPublicUrl({ bufferImg });
      }

      // Prepare data for Inngest
      const inngestData = {
        ...data.data,
        faceImage: faceImageUrl
      };

      // Send event to Inngest
      const event = await inngest.send({
        name: "image.enhance",
        data: {
          userId,
          data: inngestData,
          cost
        }
      });

      return NextResponse.json({
        success: true,
        jobId: event.ids[0],
        message: "Image enhancement started."
      }, { status: 202 });


    } catch (processingError) {
      console.error("Processing error:", processingError);

      // Release lock on error
      if (lockAcquired && userId) {
        await User.findByIdAndUpdate(userId, {
          isProcessing: false,
          processingStartedAt: null
        });
      }

      throw processingError;
    }

  } catch (error) {
    console.error("Image generation error:", error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 500 });
  }
}