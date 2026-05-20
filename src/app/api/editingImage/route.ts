import { inngest } from '@/inngest/client';
import convertBufferToPublicUrl from '@/lib/convertBufferToPublicUrl';
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";
import { createJob, JobValidationError } from '@/lib/jobService';
import dbConnect from '@/dbConnect/dbConnect';

const cost = 1;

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

    // Create job (validates credits, subscription, and concurrent limits)
    const { job } = await createJob(userId, 'edit', cost);

    // Upload images to S3 first (to avoid large payload to Inngest)
    const imageUrls: string[] = [];
    if (data.data.images && data.data.images.length > 0) {
      for (const img of data.data.images) {
        if (img && !img.startsWith('http')) {
          const base64Data = img.replace(/^data:image\/\w+;base64,/, '');
          const bufferImg = Buffer.from(base64Data, 'base64');
          const imageUrl = await convertBufferToPublicUrl({ bufferImg });
          imageUrls.push(imageUrl);
        } else {
          imageUrls.push(img);
        }
      }
    }

    // Prepare data for Inngest
    const inngestData = {
      textPrompt: data.data.textPrompt,
      images: imageUrls,
      aspectRatio: data.data.aspectRatio,
    };

    // Send event to Inngest
    await inngest.send({
      name: "image.edit",
      data: {
        userId,
        jobId: job._id.toString(),
        data: inngestData,
        cost,
      },
    });

    return NextResponse.json({
      success: true,
      jobId: job._id.toString(),
      message: "Image editing started."
    }, { status: 202 });

  } catch (error: any) {
    if (error instanceof JobValidationError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("Image editing error:", error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 500 });
  }
}