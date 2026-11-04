import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import Job from "@/models/job.model";
import dbConnect from "@/dbConnect/dbConnect";
import { failJob, isStaleJob } from '@/lib/jobService';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { jobId } = await params;
    if (!/^[a-f\d]{24}$/i.test(jobId)) return NextResponse.json({ success: false, message: 'Invalid job ID' }, { status: 400 });
    await dbConnect();
    const userId = session.user.id;

    let job = await Job.findById(jobId);

    if (!job) {
      return NextResponse.json(
        { success: false, message: "Job not found" },
        { status: 404 }
      );
    }

    // Verify the job belongs to this user
    if (job.userId.toString() !== userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 403 }
      );
    }

    if (isStaleJob(job)) {
      await failJob(jobId, 'Job timed out. Please try again.', true);
      job = await Job.findById(jobId);
      if (!job) return NextResponse.json({ success: false, message: 'Job not found' }, { status: 404 });
    }

    // Build response based on status
    const response: any = {
      success: true,
      status: job.status,
      type: job.type,
      createdAt: job.createdAt,
    };

    if (job.status === "completed" && job.result) {
      response.image = {
        url: job.result.imageUrl,
        compressedUrl: job.result.compressedUrl,
        category: job.result.category,
        videoTitle: job.result.videoTitle,
      };
    }

    if (job.status === "failed") {
      response.error = job.error || "Job failed. Please try again.";
    }

    return NextResponse.json(response, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Error checking job status:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
