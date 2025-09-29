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

export async function POST(request: NextRequest) {
  try {
    // Check session first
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

    // Parse request data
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

    // Determine if face image is present
    const hasFaceImage = !!(data.data.faceImage && data.data.faceImage.length > 0);

    // Dynamic cost: 4 credits when using custom face, otherwise 3
    const cost = hasFaceImage ? 4 : 3;

    // Check if user has enough credits
    if (user.credits < cost) {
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
      // Generate prompt
      const res = await generatePromptV2(data);
      const reply = res.prompt;
      const category = res.category;

      // Generate image with or without face swap
      let bufferImg;
      if (hasFaceImage) {
        const faceImage = data.data.faceImage;
        const res = await sendSegFaceImgV2(data, reply);
        bufferImg = await faceSwap({ bufferImage: res, faceImage });
      } else {
        bufferImg = await sendSegV2(data, reply);
      }

      // Reframe if needed
      const aspectRatio = data.data.aspectRatio;
      const quality = "standard";
      const generatedImg = aspectRatio === "16:9" 
        ? await reframeSeg({ bufferImg, aspectRatio, quality }) 
        : bufferImg;

      // Upload to S3
      const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({ generatedImg });
      const uploadedImgUrl = { originalImageUrl, compressedImageUrl };

      // Update user: deduct credits and clear processing flag
      await User.findByIdAndUpdate(userId, {
        $inc: { credits: -cost },
        isProcessing: false,
        processingStartedAt: null
      });

      return NextResponse.json({
        success: true,
        res: uploadedImgUrl,
        category: category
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
    console.error("Image generation error:", error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 500 });
  }
}