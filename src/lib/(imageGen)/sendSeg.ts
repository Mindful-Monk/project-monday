import { GoogleGenAI } from "@google/genai";
import * as fs from "node:fs";
import fetch from "node-fetch";

async function sendSeg({ data }:any,reply: any) {
  const aspectRatio = data.aspectRatio
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY environment variable is missing");

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response: any = await ai.models.generateImages({
      model: "imagen-4.0-ultra-generate-001",
      prompt: reply,
      config: {
        numberOfImages: 1,
        aspectRatio: aspectRatio,
      },
    });

    // console.log(response)

    const images =
      response?.generatedImages ||
      response?.images ||
      response?.data ||
      [];

    if (!images.length) throw new Error("No images returned from Imagen");

    let idx = 1;
    let finalBuffer: Buffer | null = null;

    for (const img of images) {
      let b64 =
        img?.image?.imageBytes ||
        img?.imageBytes ||
        img?.bytesBase64Encoded ||
        img?.b64Json;

      if (b64) {
        finalBuffer = Buffer.from(b64, "base64");
      } else if (img?.uri) {
        // fallback: fetch from uri
        const res = await fetch(img.uri);
        const arrBuf = await res.arrayBuffer();
        finalBuffer = Buffer.from(arrBuf);
      }

      if (finalBuffer) {
        fs.writeFileSync(`imagen-${idx}.png`, finalBuffer);
        idx++;
      }
    }

    if (!finalBuffer) throw new Error("Imagen did not return usable image data");

    return finalBuffer;
  } catch (error) {
    console.error("sendSeg error:", error);
    throw error;
  }
}

export default sendSeg;
