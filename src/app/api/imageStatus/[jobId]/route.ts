import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import User from "@/models/user.model";
import GeneratedImage from "@/models/generatedImage.model";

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
        const userId = session.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        // Case 1: Job is still processing
        if (user.isProcessing) {
            return NextResponse.json({
                success: true,
                status: "processing",
                message: "Image generation in progress...",
            });
        }

        // Case 2: Job is done (isProcessing = false)
        // Check if there's a stored error for this job
        if (user.lastJobError && user.lastJobId === jobId) {
            return NextResponse.json({
                success: true,
                status: "failed",
                message: user.lastJobError,
                error: user.lastJobError,
            });
        }

        // Case 3: Job completed — look for an image created after the job started
        // Use lastJobCompletedAt to verify the image is from this job session
        const imageQuery: any = { userId };
        if (user.lastJobCompletedAt) {
            // Only look for images created very recently around the completion time
            const searchWindow = new Date(user.lastJobCompletedAt.getTime() - 10000); // 10s buffer
            imageQuery.createdAt = { $gte: searchWindow };
        }

        const latestImage = await GeneratedImage.findOne(imageQuery)
            .sort({ createdAt: -1 })
            .limit(1);

        if (latestImage) {
            return NextResponse.json({
                success: true,
                status: "completed",
                message: "Job completed successfully",
                image: {
                    url: latestImage.url,
                    compressedUrl: latestImage.compressedUrl,
                    category: latestImage.category,
                },
            });
        }

        // Case 4: Not processing, no error, no image — ambiguous failure
        // This happens if the Inngest function crashed without storing an error
        return NextResponse.json({
            success: true,
            status: "failed",
            message: "Image generation failed unexpectedly. Please try again.",
            error: "Image generation failed unexpectedly. Please try again.",
        });
    } catch (error) {
        console.error("Error checking job status:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}
