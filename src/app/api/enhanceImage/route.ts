import faceSwap from '@/lib/(imageGen)/faceSwap';
import { generatePrompt } from '@/lib/(imageGen)/generatePrompt';
import generateSeg from '@/lib/(imageEnhance)/generateSeg'
import uploadImgToCloudinary from '@/lib/uploadImgToCloudinary';
import uploadImgToS3 from '@/lib/uploadImgToS3';
import axios from 'axios';
import { NextRequest, NextResponse } from "next/server";
import reframeSeg from '@/lib/reframeSeg';
import { getServerSession } from 'next-auth';

export async function POST(request:NextRequest) {

  try {

    const session = await getServerSession();
        if (!session) {
          return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
        }

    const data  = await request.json()
    
    // console.log("This is data recieved from the client in enhanceImage api: ", data)

    const bufferImg = await generateSeg(data) 

    
    const aspectRatio = data.data.aspectRatio
    const quality = data.data.quality

   const generatedImg =  await reframeSeg({bufferImg, aspectRatio, quality})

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