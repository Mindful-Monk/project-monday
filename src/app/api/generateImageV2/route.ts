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

    const userCredits = user.credits;
    const data = await request.json()

    let hasFaceImage

    if (data.data.faceImage === null || data.data.faceImage === undefined || data.data.faceImage.length < 1) {
      hasFaceImage = false;
    } else {
      hasFaceImage = true;
    }

    // Dynamic cost: 4 credits when using custom face, otherwise 3
    const cost = hasFaceImage ? 4 : 3



    if (userCredits < cost || userCredits < 3) {
      return NextResponse.json({ success: false, message: "Not enough credits. Please buy credits" }, { status: 400 });
    }
    
    await User.findByIdAndUpdate(userId, {
      isProcessing: true,
      processingStartedAt: new Date()
    });

    try {

      const res = await generatePromptV2(data)
      
      const reply = res.prompt
      const category = res.category

      // console.log("This is chat gpt recieved from the generatePromptV2 in generateImage api: ", reply)

      const receivedData = { data }

      let bufferImg
      const faceImage = data.data.faceImage
      if (hasFaceImage) {
        const res = await sendSegFaceImgV2(data, reply)
        bufferImg = await faceSwap({ bufferImage: res, faceImage })

      }
      else {
        bufferImg = await sendSegV2(data, reply)
      }

      const aspectRatio = data.data.aspectRatio
      const quality = "standard"


      const generatedImg = aspectRatio === "16:9" ? await reframeSeg({ bufferImg, aspectRatio, quality }) : bufferImg

      const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({ generatedImg })

      const uploadedImgUrl = { originalImageUrl, compressedImageUrl }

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