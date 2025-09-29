import uploadImgToS3 from "@/lib/uploadImgToS3";
import { GoogleGenAI } from "@google/genai";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/models/user.model";

const MAX_IMAGES = 7;
const MAX_SIZE_MB = 10;
const COST = 1;

export async function POST(request: NextRequest) {
  try {
    // Check session
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const userId = session?.user.id;

    // Validate origin
    const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
    if (request.headers.get("origin") !== allowedOrigin) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    // Check API key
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

    // Parse request body
    const data = await request.json();
    const prompt = data.data.textPrompt;
    const images: string[] = data.data.images || [];

    // Validate image count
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

    // Get user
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

    // Check if user has enough credits
    if (user.credits < COST) {
      return NextResponse.json({
        success: false,
        message: "Not enough credits. Please buy credits"
      }, { status: 402 });
    }

    // Mark user as processing
    await User.findByIdAndUpdate(userId, {
      isProcessing: true,
      processingStartedAt: new Date()
    });

    try {
      // Prepare image parts
      const imageParts: any[] = [{ text: prompt }];

      for (const img of images) {
        // Remove base64 header
        const base64Data = img.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, "base64");

        // Check size (bytes → MB)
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

      // Generate content with Gemini
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
      });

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

      // Upload to S3
      const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({
        generatedImg,
      });

      const uploadedImgUrl = { originalImageUrl, compressedImageUrl };

      // Update user: deduct credits and clear processing flag
      await User.findByIdAndUpdate(userId, {
        $inc: { credits: -COST },
        isProcessing: false,
        processingStartedAt: null
      });

      return NextResponse.json({
        success: true,
        res: uploadedImgUrl,
      });

    } catch (processingError) {
      // Reset processing flag on error (credits NOT deducted)
      await User.findByIdAndUpdate(userId, {
        isProcessing: false,
        processingStartedAt: null
      });
      throw processingError;
    }

  } catch (error: any) {
    console.error("Gemini image generation error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal server error. Please try again",
        code: "SERVER_ERROR",
      },
      { status: 500 }
    );
  }
}