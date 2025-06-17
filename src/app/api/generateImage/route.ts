import faceSwap from '@/lib/(imageGen)/faceSwap';
import { generatePrompt } from '@/lib/(imageGen)/generatePrompt';
import sendSeg from '@/lib/(imageGen)/sendSeg'
import uploadImgToCloudinary from '@/lib/uploadImgToCloudinary';
import uploadImgToS3 from '@/lib/uploadImgToS3';
import axios from 'axios';
import { NextRequest, NextResponse } from "next/server";

export async function POST(request:NextRequest) {
  try {

    const {data} = await request.json()
    // console.log("This is data recieved from the client in generateImage api: ", data)
    const gptData = {data}
    const response = await generatePrompt(gptData)

    const reply = response

    // console.log("This is data recieved from the generatePrompt in generateImage api: ", reply)


    const aspectRatio = data.aspectRatio


    // const bufferImage = await sendSeg({reply, aspectRatio})
    const bufferImage = await sendSeg({reply, aspectRatio})

    // console.log("This is data recieved from the sendSeg in generateImage api: ", bufferImage)

    const faceImage = data.faceImage;
    // console.log("This is face image from form data: ", faceImage)
    // console.log("This is buffer image from sendSeg: ", bufferImage)

    let generatedImg
    
    if (data.faceImage === null || data.faceImage === undefined || data.faceImage.length < 1) {
      generatedImg = bufferImage
    }
    else{
      generatedImg = await faceSwap({bufferImage, faceImage})
    }
    
    
    // const uploadedImgUrl = await uploadImgToCloudinary({generatedImg})
    const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({generatedImg})

    const uploadedImgUrl = { originalImageUrl, compressedImageUrl }

    // console.log("This is uploadedImgUrl in generateImage api: ", uploadedImgUrl)

    return NextResponse.json({
      success: true,
      res:uploadedImgUrl
    }, {status: 200})
  } catch (error) {
    console.log(error)
    return NextResponse.json({
      success: false,
      message: "Some error in api code",
    }, {status: 400})
  }
}