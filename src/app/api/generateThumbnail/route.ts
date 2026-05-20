import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from '../auth/[...nextauth]/options';
import { inngest } from '@/inngest/client';
import convertBufferToPublicUrl from '@/lib/convertBufferToPublicUrl';
import { createJob, validateUserForJob, JobValidationError } from '@/lib/jobService';
import dbConnect from '@/dbConnect/dbConnect';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
    if (request.headers.get("origin") !== allowedOrigin) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    await dbConnect();
    const data = await request.json();

    // Calculate cost
    const hasFaceImages = !!(data.data.faceImages && data.data.faceImages.length > 0);
    const modelVersion = data.data.modelVersion;
    let cost: number;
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

    // --- FEATURE ACCESS CONTROL ---
    // Validate user first (credits, subscription) before checking features
    const user = await validateUserForJob(userId, cost);
    const userPlan = user.subscriptionPlan || 'Free';
    const payload = data.data;
    const restrictedFeatures: string[] = [];

    if (userPlan === 'Basic') {
      if (payload.textOnThumbnail && payload.textOnThumbnail.trim() !== '') {
        restrictedFeatures.push('Custom Text');
      }
      if (payload.style && payload.style !== 'auto') {
        restrictedFeatures.push('Premium Styles');
      }
      if (payload.aspectRatio && payload.aspectRatio !== '16:9') {
        restrictedFeatures.push('Custom Aspect Ratio');
      }
    }

    if (userPlan === 'Basic' || userPlan === 'Plus') {
      if (payload.customInstructions && payload.customInstructions.trim() !== '') {
        restrictedFeatures.push('Custom Instructions');
      }
    }

    if (restrictedFeatures.length > 0) {
      return NextResponse.json({
        success: false,
        message: `Plan Upgrade Required. The following features are not available on your plan: ${restrictedFeatures.join(', ')}.`,
        details: restrictedFeatures
      }, { status: 403 });
    }
    // ----------------------------

    // Create job (validates concurrent limits)
    const { job } = await createJob(userId, 'generate', cost);

    // Upload face images to S3 to avoid payload size limits
    let faceImageUrls: string[] = [];
    if (data.data.faceImages && data.data.faceImages.length > 0) {
      try {
        for (const faceImage of data.data.faceImages) {
          const base64Data = faceImage.replace(/^data:image\/\w+;base64,/, '');
          const bufferImg = Buffer.from(base64Data, 'base64');
          const faceImageUrl = await convertBufferToPublicUrl({ bufferImg });
          faceImageUrls.push(faceImageUrl);
        }
      } catch (uploadError) {
        console.error('Error uploading face images:', uploadError);
      }
    }

    // Prepare data for Inngest
    const inngestData = {
      ...data,
      data: { ...data.data, faceImages: faceImageUrls }
    };

    // Send event to Inngest
    await inngest.send({
      name: "thumbnail.generate",
      data: {
        userId,
        jobId: job._id.toString(),
        data: inngestData,
        cost,
        modelVersion,
      },
    });

    return NextResponse.json({
      success: true,
      jobId: job._id.toString(),
      message: "Image generation started."
    }, { status: 202 });

  } catch (error: any) {
    if (error instanceof JobValidationError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("Image generation error:", error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 500 });
  }
}