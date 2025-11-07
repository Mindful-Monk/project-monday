"use server";
import axios from "axios";
import faceSwap from "@/lib/(imageGen)/faceSwap";
import { generatePromptV2 } from "@/lib/(imageGenV2)/generatePromptV2";
import sendSegFaceImgV2 from "@/lib/(imageGenV2)/sendSegFaceImgV2";
import sendGPT from "@/lib/(imageGenV2)/sendGPT";
import reframeSeg from "@/lib/reframeSeg";

const api = axios.create({
  baseURL: process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL,
  timeout: 20000,
});

export async function generateImageV2(data: any) {
  const hasFaceImage = !!(data?.data?.faceImage && data.data.faceImage.length > 0);

  const promptRes = await generatePromptV2(data);
  const prompt = promptRes.prompt;

  console.log("promptRes: ",promptRes)
  const category = promptRes.category;

  let bufferImg: Buffer;
  if (hasFaceImage) {
    const segBuf = await sendSegFaceImgV2(data, prompt);
    bufferImg = await faceSwap({ bufferImage: segBuf, faceImage: data.data.faceImage });
  } else {
    bufferImg = await sendGPT(data, prompt);
  }

  const aspectRatio = data?.data?.aspectRatio ?? "16:9";
  const finalBuffer =
    aspectRatio === "16:9"
      ? await reframeSeg({ bufferImg, aspectRatio, quality: "standard" })
      : bufferImg;

  // 👇 send base64 to the upload API
  const b64 = Buffer.from(finalBuffer).toString("base64");
  const resp = await api.post("/api/uploadImgToS3API", { generatedImgBase64: b64 });

  const { originalImageUrl, compressedImageUrl } = resp.data.res;

  console.log("url" , resp.data.res )

  // … save to DB, deduct credits, etc.
  return { originalImageUrl, compressedImageUrl, category };
}
