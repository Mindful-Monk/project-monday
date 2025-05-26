import { generatePrompt } from '@/lib/(imageGen)/generatePrompt';
import sendSeg from '@/lib/(imageGen)/sendSeg'
import uploadImgToCloudinary from '@/lib/uploadImgToCloudinary';
import axios from 'axios';
import { NextRequest, NextResponse } from "next/server";

export async function POST(request:NextRequest) {
  try {

    const {data} = await request.json()
    console.log("This is data recieved from the client in generateImage api: ", data)
    const gptData = {data}
    const response = await generatePrompt(gptData)

    const reply = response.output_text

    console.log("This is data recieved from the generatePrompt in generateImage api: ", reply)


    const aspectRatio = data.aspectRatio


    const generatedImg = await sendSeg({reply, aspectRatio})

    console.log("This is data recieved from the sendSeg in generateImage api: ", generatedImg)

    const uploadedImgUrl = await uploadImgToCloudinary({generatedImg})

    return NextResponse.json({
      success: true,
      res:uploadedImgUrl
    }, {status: 200})
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "Some error in api code"
    }, {status: 400})
  }
}