import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from '../auth/[...nextauth]/options';
import User from '@/models/user.model';
import { inngest } from '@/inngest/client';
import convertBufferToPublicUrl from '@/lib/convertBufferToPublicUrl';

// CONFIGURABLE: Maximum processing time before lock expires (in minutes)
const MAX_PROCESSING_TIME_MINUTES = 2;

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
      const maxLockAge = MAX_PROCESSING_TIME_MINUTES;
      //   const maxLockAge = MAX_PROCESSING_TIME_MINUTES * 60 * 1000;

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

    const hasFaceImages = !!(data.data.faceImages && data.data.faceImages.length > 0);
    const modelVersion = data.data.modelVersion
    let cost: number
    if (modelVersion === 'V1') {
      cost = 2;
    } else if (modelVersion === 'V2') {
      cost = hasFaceImages ? 3 : 2;
    } else if (modelVersion === 'V2_Fast') {
      cost = hasFaceImages ? 2 : 1;
    } else if (modelVersion === 'V3') {
      cost = hasFaceImages ? 4 : 3;
    } else if (modelVersion === 'V4') {
      cost = hasFaceImages ? 5 : 4;
    } else {
      cost = 4;
    }

    // Check if user has enough credits (Regular + Subscription)
    const totalCredits = (user.credits || 0) + (user.subscriptionCredits || 0);
    if (totalCredits < cost) {
      return NextResponse.json({
        success: false,
        message: "Not enough credits. Please buy credits"
      }, { status: 402 });
    }


    if (user.subscriptionStatus === 'expired') {
      return NextResponse.json({
        success: false,
        message: "Subscription expired. Please renew your subscription"
      }, { status: 402 });
    }

    // --- FEATURE ACCESS CONTROL ---
    // Enforce restrictions for Basic plan users
    const userPlan = user.subscriptionPlan || 'Free'; // Default to Basic if not set
    const payload = data.data;
    const restrictedFeatures: string[] = [];

    if (userPlan === 'Basic') {

      // 1. Check Custom Text (must be empty)
      if (payload.textOnThumbnail && payload.textOnThumbnail.trim() !== '') {
        restrictedFeatures.push('Custom Text');
      }

      // 2. Check Style (must be 'auto' or undefined/null)
      // Note: Front-end sends 'auto' by default. 
      if (payload.style && payload.style !== 'auto') {
        restrictedFeatures.push('Premium Styles');
      }

      // 3. Check Aspect Ratio (must be '16:9' or undefined/null)
      if (payload.aspectRatio && payload.aspectRatio !== '16:9') {
        restrictedFeatures.push('Custom Aspect Ratio');
      }
    }

    // Enforce restrictions for Basic AND Plus plans (Custom Instructions is Pro-only)
    if (userPlan === 'Basic' || userPlan === 'Plus') {
      // 4. Check Custom Instructions (must be empty)
      if (payload.customInstructions && payload.customInstructions.trim() !== '') {
        restrictedFeatures.push('Custom Instructions');
      }
    }

    // If any restricted features are used, deny the request
    if (restrictedFeatures.length > 0) {
      return NextResponse.json({
        success: false,
        message: `Plan Upgrade Required. The following features are not available on your plan: ${restrictedFeatures.join(', ')}.`,
        details: restrictedFeatures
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

    // If there are face images, upload them to S3 first to avoid payload size limits
    let faceImageUrls: string[] = [];
    if (data.data.faceImages && data.data.faceImages.length > 0) {
      try {
        // Upload all face images to S3
        for (const faceImage of data.data.faceImages) {
          // Convert base64 to buffer
          const base64Data = faceImage.replace(/^data:image\/\w+;base64,/, '');
          const bufferImg = Buffer.from(base64Data, 'base64');

          const faceImageUrl = await convertBufferToPublicUrl({ bufferImg });
          faceImageUrls.push(faceImageUrl);
          // console.log("Converted face image URL:", faceImageUrl);
        }
      } catch (uploadError) {
        console.error('Error uploading face images:', uploadError);
        // Continue without face images rather than failing
      }
    }

    // Prepare data for Inngest (replace base64 face images with S3 URLs)
    const inngestData = {
      ...data,
      data: {
        ...data.data,
        faceImages: faceImageUrls, // Replace base64 array with S3 URL array
      }
    };

    // Send event to Inngest for async processing
    const event = await inngest.send({
      name: "thumbnail.generate",
      data: {
        userId,
        data: inngestData,
        cost,
        modelVersion,
      },
    });

    // Return immediately with job ID
    return NextResponse.json({
      success: true,
      jobId: event.ids[0],
      message: "Image generation started. Use the job ID to check status."
    }, { status: 202 }); // 202 Accepted

  } catch (error) {
    console.error("Image generation error:", error);

    // Release lock on error
    if (lockAcquired && userId) {
      try {
        await User.findByIdAndUpdate(userId, {
          isProcessing: false,
          processingStartedAt: null
        });
      } catch (unlockError) {
        console.error(`CRITICAL: Failed to release lock for user ${userId}:`, unlockError);
      }
    }

    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 500 });
  }
}