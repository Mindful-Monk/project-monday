import { inngest } from '@/inngest/client';
import convertBufferToPublicUrl from '@/lib/convertBufferToPublicUrl';
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/options';
import { createJob, validateUserForJob, JobValidationError } from '@/lib/jobService';
import dbConnect from '@/dbConnect/dbConnect';

const cost = 2;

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

    // Validate user first for plan check
    const user = await validateUserForJob(userId, cost);

    // Feature access control — Basic plan cannot enhance
    const userPlan = user.subscriptionPlan || 'Free';
    if (userPlan === 'Basic') {
      return NextResponse.json({
        success: false,
        message: "Plan Upgrade Required. Enhance Thumbnail feature is not available on the Basic plan.",
      }, { status: 403 });
    }

    // Create job (validates concurrent limits)
    const { job } = await createJob(userId, 'enhance', cost);

    // Upload face image to S3 if present (to avoid large payload to Inngest)
    let faceImageUrl = data.data.faceImage;
    if (faceImageUrl && !faceImageUrl.startsWith('http')) {
      const base64Data = faceImageUrl.replace(/^data:image\/\w+;base64,/, '');
      const bufferImg = Buffer.from(base64Data, 'base64');
      faceImageUrl = await convertBufferToPublicUrl({ bufferImg });
    }

    // Send event to Inngest
    await inngest.send({
      name: "image.enhance",
      data: {
        userId,
        jobId: job._id.toString(),
        data: { ...data.data, faceImage: faceImageUrl },
        cost,
      },
    });

    return NextResponse.json({
      success: true,
      jobId: job._id.toString(),
      message: "Image enhancement started."
    }, { status: 202 });

  } catch (error: any) {
    if (error instanceof JobValidationError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("Image enhancement error:", error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 500 });
  }
}