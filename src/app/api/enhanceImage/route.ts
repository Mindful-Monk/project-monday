import generateSeg from '@/lib/(imageEnhance)/generateSeg'
import uploadImgToS3 from '@/lib/uploadImgToS3';
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/options';
import User from '@/models/user.model';

export async function POST(request: NextRequest) {
  try {

    const session = await getServerSession(authOptions)
    const userId = session?.user.id

    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
    if (request.headers.get("origin") !== allowedOrigin) {
      return NextResponse.json({ success: false, message: "Unknown request" }, { status: 403 });
    }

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

    try {
      const userCredits = user.credits;

      const data = await request.json()

      const cost = 1

      if (userCredits < cost || userCredits < 1) {
        return NextResponse.json({ success: false, message: "Not enough credits. Please buy credits" }, { status: 400 });
      }

      await User.findByIdAndUpdate(userId, {
        isProcessing: true,
        processingStartedAt: new Date()
      });

      const generatedImg = await generateSeg(data)

      const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({ generatedImg })

      const uploadedImgUrl = { originalImageUrl, compressedImageUrl }

      await User.findByIdAndUpdate(userId, {
        $inc: { credits: -cost },
        isProcessing: false,
        processingStartedAt: null
      });

      return NextResponse.json({
        success: true,
        res: uploadedImgUrl
      }, { status: 200 })

    } catch (processingError) {
      await User.findByIdAndUpdate(userId, {
        isProcessing: false,
        processingStartedAt: null
      });
      throw processingError;
    }

  } catch (error) {
    console.log(error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 400 });
  }
}