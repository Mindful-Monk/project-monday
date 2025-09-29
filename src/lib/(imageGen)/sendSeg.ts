import { GoogleGenAI } from "@google/genai";
import * as fs from "node:fs";
import fetch from "node-fetch";

async function sendSeg({
  reply,
  aspectRatio,
}: {
  reply: string;
  aspectRatio: "16:9" | "9:16" | "1:1";
}) {
  const projectId = process.env.GOOGLE_CLOUD_PROJECT;
  const location = process.env.GOOGLE_CLOUD_LOCATION || "us-central1";

  if (!projectId) {
    throw new Error("GOOGLE_CLOUD_PROJECT environment variable is missing");
  }

  // Parse credentials from base64 or JSON
  let credentials;
  
  if (process.env.GOOGLE_CREDENTIALS_BASE64) {
    try {
      const decoded = Buffer.from(
        process.env.GOOGLE_CREDENTIALS_BASE64,
        'base64'
      ).toString('utf-8');
      credentials = JSON.parse(decoded);
    } catch (error) {
      throw new Error("Failed to parse GOOGLE_CREDENTIALS_BASE64");
    }
  } else if (process.env.GOOGLE_CREDENTIALS) {
    try {
      credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS);
    } catch (error) {
      throw new Error("Failed to parse GOOGLE_CREDENTIALS");
    }
  }

  const ai = new GoogleGenAI({
    vertexai: true,
    project: projectId,
    location: location,
    ...(credentials && { credentials }),
  });

  try {
    const response: any = await ai.models.generateImages({
      model: "imagen-4.0-fast-generate-001",
      prompt: reply,
      config: {
        numberOfImages: 1,
        aspectRatio: aspectRatio,
      },
    });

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