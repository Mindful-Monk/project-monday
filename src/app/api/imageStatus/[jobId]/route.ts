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
        if (!session) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const { jobId } = await params;
        const userId = session.user.id;

        // Check if user is still processing
        const user = await User.findById(userId);
        if (!user) {
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        // If user is not processing, the job is complete or failed
        if (!user.isProcessing) {
            // Fetch the latest generated image for this user
            const latestImage = await GeneratedImage.findOne({ userId })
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

            // No image found - might have failed
            return NextResponse.json({
                success: true,
                status: "completed",
                message: "Job completed. Check your images.",
            });
        }

        // Job is still processing
        return NextResponse.json({
            success: true,
            status: "processing",
            message: "Image generation in progress...",
        });
    } catch (error) {
        console.error("Error checking job status:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}
