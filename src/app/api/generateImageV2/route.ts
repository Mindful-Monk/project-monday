import faceSwap from '@/lib/(imageGen)/faceSwap';
import sendSeg from '@/lib/(imageGen)/sendSeg'
import { generatePromptV2 } from '@/lib/(imageGenV2)/generatePromptV2';
import sendSegFaceImgV2 from '@/lib/(imageGenV2)/sendSegFaceImgV2';
import sendSegV2 from '@/lib/(imageGenV2)/sendSegV2';
import reframeSeg from '@/lib/reframeSeg';
import uploadImgToCloudinary from '@/lib/uploadImgToCloudinary';
import uploadImgToS3 from '@/lib/uploadImgToS3';
import axios from 'axios';
import { NextRequest, NextResponse } from "next/server";

export async function POST(request:NextRequest) {
  try {

    const data  = await request.json()


    const reply = await generatePromptV2(data)
    
    // console.log("This is data recieved from the client in enhanceImage api: ", data)

    // console.log("This is data recieved from the generatePromptV2 in generateImage api: ", reply)

    let hasFaceImage

    if (data.faceImage === null || data.faceImage === undefined || data.faceImage.length < 1) {
        hasFaceImage = false;
    } else {
        hasFaceImage = true;
        }

    const bufferImg = hasFaceImage? (await sendSegFaceImgV2(data, reply)) : (await sendSegV2(data, reply)
)
    
    const aspectRatio = data.data.aspectRatio
    // const quality = data.data.quality
    const quality = "standard"


    const generatedImg = aspectRatio==="16:9"? await reframeSeg({bufferImg, aspectRatio, quality}): bufferImg

    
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