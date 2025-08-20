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

    let cost
    if (hasFaceImage) {
      cost = 4;
    }
    else {
      cost = 3
    }



    if (userCredits < cost || userCredits < 3) {
      return NextResponse.json({ success: false, message: "Not enough credits. Please buy credits" }, { status: 400 });
    }

    // Mark user as processing in database
    await User.findByIdAndUpdate(userId, {
      isProcessing: true,
      processingStartedAt: new Date()
    });

    try {

      const reply = await generatePromptV2(data)

      // console.log("This is data recieved from the client in enhanceImage api: ", data)

      // console.log("This is chat gpt recieved from the generatePromptV2 in generateImage api: ", reply)

      const receivedData = { data }
      // console.log('This is receivedData: ', receivedData)

      // console.log("THis has face: ", hasFaceImage)
      // console.log("Face Image Length: ", data.data.faceImage?.length || 0);
      // console.log("Face Image Preview: ", data.data.faceImage?.substring(0, 30) || "No Image Data");


      // console.log('Headers:', request.headers);
      // console.log('Body:', request.body);

      let bufferImg
      const faceImage = data.data.faceImage
      if (hasFaceImage) {
        const res = await sendSegFaceImgV2(data, reply)
        bufferImg = await faceSwap({ bufferImage: res, faceImage })

      }
      else {
        bufferImg = await sendSegV2(data, reply)
      }

      // console.log('This is bufferImg: ', bufferImg)

      // const bufferImg = hasFaceImage ? (await sendSegFaceImgV2(data, reply)) : (await sendSegV2(data, reply))

      //  let generatedImg;
      //       if (data.faceImage === null || data.faceImage === undefined || data.faceImage.length < 1) {
      //         generatedImg = bufferImage;
      //       } else {
      //         generatedImg = await faceSwap({ bufferImage, faceImage });
      //       }

      const aspectRatio = data.data.aspectRatio
      // const quality = data.data.quality
      const quality = "standard"


      const generatedImg = aspectRatio === "16:9" ? await reframeSeg({ bufferImg, aspectRatio, quality }) : bufferImg


      // const uploadedImgUrl = await uploadImgToCloudinary({generatedImg})
      const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({ generatedImg })

      const uploadedImgUrl = { originalImageUrl, compressedImageUrl }

      // console.log("This is uploadedImgUrl in generateImage api: ", uploadedImgUrl)

      await User.findByIdAndUpdate(userId, {
        $inc: { credits: -cost },
        isProcessing: false,
        processingStartedAt: null
      });

      return NextResponse.json({
        success: true,
        res: uploadedImgUrl
      }, { status: 200 });

    } catch (processingError) {
      // Clear processing flag on error
      await User.findByIdAndUpdate(userId, {
        isProcessing: false,
        processingStartedAt: null
      });
      throw processingError; // Re-throw to be caught by outer catch
    }

  } catch (error) {
    console.log(error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 400 });
  }
}