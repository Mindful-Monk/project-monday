import OpenAI from "openai";
import { writeFile } from "fs/promises";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY, // make sure this is set
      // Don't set baseURL unless you're overriding the default OpenAI endpoint
    });

    const img = await client.images.generate({
      model: "gpt-image-1", // This IS valid
      prompt: "A cute baby sea otter",
      n: 1,
      size: "1024x1024",
    //   response_format: "b64_json", // this is important if you're decoding it
    });

    const base64 = img.data?.[0]?.b64_json;

    if (!base64) {
      throw new Error("No image data returned from OpenAI.");
    }

    const imageBuffer = Buffer.from(base64, "base64");
    await writeFile("public/output.png", imageBuffer);

    return NextResponse.json({
      message: "Image generated successfully!",
      success: true,
      imageUrl: "/output.png",
    });
  } catch (error) {
    console.error("OpenAI image generation error:", error);
    return NextResponse.json({
      message: "Something went wrong",
      success: false,
    }, { status: 500 });
  }
}
