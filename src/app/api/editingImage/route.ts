import uploadImgToS3 from "@/lib/uploadImgToS3";
import { GoogleGenAI } from "@google/genai";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/models/user.model";

const MAX_IMAGES = 7;
const MAX_SIZE_MB = 10;

export async function POST(request: NextRequest) {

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

  // const DAILY_LIMIT = 4;
  const DAILY_LIMIT = parseInt(process.env.DAILY_IMAGE_EDIT_LIMIT || "5");

  async function checkUsageLimit(user: any) {
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const lastReset = user.usageLastResetDate
      ? user.usageLastResetDate.toISOString().slice(0, 10)
      : null;

    // Reset daily counter if new day
    if (lastReset !== today) {
      user.imageEditUsed = 0;
      user.usageLastResetDate = new Date();
    }

    const resetAt = new Date();
    resetAt.setUTCHours(24, 0, 0, 0); // midnight UTC, adjust if needed

     // Case 1: User still within free daily limit
  if (user.imageEditUsed < DAILY_LIMIT) {
    user.imageEditUsed += 1;
    await user.save();

    return { success: true, usedCredits: false };
  }

   // Case 2: Daily free limit reached, but user has credits
   if (user.credits > 0) {
    user.credits -= 1;
    await user.save();

    return { 
      success: true, 
      usedCredits: true,
      message: "Free limit reached, used 1 credit instead." 
    };
  }

   // Case 3: Limit reached AND no credits left
   return {
    success: false,
    error: `Your daily limit resets at ${resetAt.toLocaleString()}, or buy credits to continue editing.`,
  };


    // Enforce limit
    // if (user.imageEditUsed >= DAILY_LIMIT) {
    //   return {
    //     success: false,
    //     error: `Your daily limit resets at ${resetAt.toLocaleString()}, or you can buy credits to continue editing.`,
    //     code: "LIMIT_REACHED",
    //   };
    // }

    // Increment usage
    // user.imageEditUsed += 1;
    // await user.save();

    // return { success: true, used: user.imageEditUsed, limit: DAILY_LIMIT };
  }

  const usage = await checkUsageLimit(user);
  if (!usage.success) {
    return NextResponse.json(usage, { status: 403 });
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      {
        success: false,
        error: "Google AI API key not configured",
        code: "MISSING_API_KEY",
      },
      { status: 500 }
    );
  }

  const data = await request.json();

  const prompt = data.data.textPrompt;
  const images: string[] = data.data.images || [];
  // const image: string = data.data.image || "";

  // ✅ Validation
  if (images.length > MAX_IMAGES) {
    return NextResponse.json(
      {
        success: false,
        error: `You can only upload up to ${MAX_IMAGES} images.`,
        code: "TOO_MANY_IMAGES",
      },
      { status: 400 }
    );
  }

  const imageParts: any[] = [{ text: prompt }];

  for (const img of images) {
    // remove base64 header
    const base64Data = img.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    // check size (bytes → MB)
    const sizeMB = buffer.length / (1024 * 1024);
    if (sizeMB > MAX_SIZE_MB) {
      return NextResponse.json(
        {
          success: false,
          error: `Each image must be less than ${MAX_SIZE_MB}MB.`,
          code: "IMAGE_TOO_LARGE",
        },
        { status: 400 }
      );
    }

    imageParts.push({
      inlineData: { mimeType: "image/png", data: base64Data },
    });
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image-preview",
      contents: [
        {
          role: "user",
          parts: imageParts,
        },
      ],
    });

    let generatedImg: Buffer | null = null;

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        generatedImg = Buffer.from(part.inlineData.data!, "base64");
      }
    }

    if (!generatedImg) {
      return NextResponse.json(
        {
          success: false,
          error: "No image returned from Gemini",
          code: "NO_IMAGE",
        },
        { status: 500 }
      );
    }

    // ✅ Upload to S3
    const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({
      generatedImg,
    });

    const uploadedImgUrl = { originalImageUrl, compressedImageUrl }

    return NextResponse.json({
      success: true,
      res: uploadedImgUrl,
    });
  } catch (err: any) {
    console.error("error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || "Something went wrong",
        code: "SERVER_ERROR",
      },
      { status: 500 }
    );
  }
}
