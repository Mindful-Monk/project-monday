export const runtime = "nodejs";

import { NextResponse } from "next/server";
import uploadImgToS3 from "@/lib/uploadImgToS3";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Allow either {generatedImgBase64} or {generatedImg}
    let buffer: Buffer | null = null;

    if (body?.generatedImgBase64 && typeof body.generatedImgBase64 === "string") {
      const b64 = body.generatedImgBase64.replace(/^data:\w+\/\w+;base64,/, "");
      buffer = Buffer.from(b64, "base64");
    } else if (body?.generatedImg) {
      // If someone sends a Uint8Array/ArrayBuffer
      buffer = Buffer.isBuffer(body.generatedImg)
        ? body.generatedImg
        : Buffer.from(body.generatedImg);
    }

    if (!buffer) {
      return NextResponse.json(
        { success: false, message: "No image buffer provided" },
        { status: 400 }
      );
    }

    const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({
      generatedImg: buffer,
    });

    return NextResponse.json(
      { success: true, res: { originalImageUrl, compressedImageUrl } },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("uploadImgToS3API error:", err);
    return NextResponse.json(
      { success: false, message: err?.message ?? "Upload failed" },
      { status: 500 }
    );
  }
}
