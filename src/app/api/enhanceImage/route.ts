import generateSeg from '@/lib/(imageEnhance)/generateSeg';
import uploadImgToS3 from '@/lib/uploadImgToS3';
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/options';
import User from '@/models/user.model';

const COST = 1;

export async function POST(request: NextRequest) {
  try {
    // Check session
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const userId = session?.user.id;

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

    // Check if user is already processing a request
    if (user.isProcessing) {
      return NextResponse.json({
        success: false,
        message: "Please wait for your current request to complete before submitting another one"
      }, { status: 429 });
    }

    // Check if user has enough credits
    if (user.credits < COST) {
      return NextResponse.json({ 
        success: false, 
        message: "Not enough credits. Please buy credits" 
      }, { status: 402 });
    }

    // Mark user as processing
    await User.findByIdAndUpdate(userId, {
      isProcessing: true,
      processingStartedAt: new Date()
    });

    try {
      // Generate enhanced image
      const generatedImg = await generateSeg(data);

      // Upload to S3
      const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({ generatedImg });
      const uploadedImgUrl = { originalImageUrl, compressedImageUrl };

      // Update user: deduct credits and clear processing flag
      await User.findByIdAndUpdate(userId, {
        $inc: { credits: -COST },
        isProcessing: false,
        processingStartedAt: null
      });

      return NextResponse.json({
        success: true,
        res: uploadedImgUrl
      }, { status: 200 });

    } catch (processingError) {
      // Reset processing flag on error (credits NOT deducted)
      await User.findByIdAndUpdate(userId, {
        isProcessing: false,
        processingStartedAt: null
      });
      throw processingError;
    }

  } catch (error) {
    console.error("Image enhancement error:", error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 500 }); // Changed from 400 to 500
  }
}