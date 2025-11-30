import uploadImgToS3 from "@/lib/uploadImgToS3";
import { GoogleGenAI, Modality } from "@google/genai";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/models/user.model";

const MAX_IMAGES = 7;
const MAX_SIZE_MB = 10;
const cost = 1;

// CONFIGURABLE: Maximum processing time before lock expires (in minutes)
const MAX_PROCESSING_TIME_MINUTES = 2;

export async function POST(request: NextRequest) {

  let userId: string | null = null;
  let lockAcquired = false;

  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    userId = session?.user.id;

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

    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    // Normalize undefined/null to false for isProcessing
    const isCurrentlyProcessing = user.isProcessing === true;
    const processingStartedAt = user.processingStartedAt;

    // Check if lock is expired (stale lock detection)
    if (isCurrentlyProcessing && processingStartedAt) {
      const lockAge = Date.now() - new Date(processingStartedAt).getTime();
      const maxLockAge = MAX_PROCESSING_TIME_MINUTES * 60 * 1000;

      if (lockAge > maxLockAge) {
        console.warn(`Stale lock detected for user ${userId}. Auto-releasing.`);
        // Release stale lock
        await User.findByIdAndUpdate(userId, {
          isProcessing: false,
          processingStartedAt: null
        });
      } else {
        return NextResponse.json({
          success: false,
          message: "Please wait for your current request to complete before submitting another one"
        }, { status: 429 });
      }
    } else if (isCurrentlyProcessing && !processingStartedAt) {
      // Lock exists but no timestamp - treat as stale
      console.warn(`Lock without timestamp detected for user ${userId}. Auto-releasing.`);
      await User.findByIdAndUpdate(userId, {
        isProcessing: false,
        processingStartedAt: null
      });
    }
    // If isProcessing is false/undefined/null, proceed normally (no lock exists)

    // Check if user has enough credits
    if (user.credits < cost) {
      return NextResponse.json({
        success: false,
        message: "Not enough credits. Please buy credits"
      }, { status: 402 });
    }

    // Atomic lock acquisition with findOneAndUpdate
    // Match on: _id AND (isProcessing is false OR isProcessing doesn't exist OR isProcessing is null)
    const lockedUser = await User.findOneAndUpdate(
      {
        _id: userId,
        $or: [
          { isProcessing: false },
          { isProcessing: { $exists: false } },
          { isProcessing: null }
        ]
      },
      {
        isProcessing: true,
        processingStartedAt: new Date()
      },
      { new: true }
    );

    if (!lockedUser) {
      // Another request beat us to it
      return NextResponse.json({
        success: false,
        message: "Another request is already being processed"
      }, { status: 429 });
    }

    lockAcquired = true;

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

      // Generate content with Vertex AI
      const project = process.env.GOOGLE_CLOUD_PROJECT_ID || 'gen-lang-client-0944058757';
      const location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';

      const client = new GoogleGenAI({
        vertexai: true,
        project: project,
        location: location,
      });

      const groundingTool = {
        googleSearch: {},
      };

      const response = await client.models.generateContent({
        model: "gemini-3-pro-image-preview",
        contents: [
          {
            role: "user",
            parts: imageParts,
          },
        ],
        config: {
          responseModalities: [Modality.TEXT, Modality.IMAGE],
          tools: [groundingTool],
          imageConfig: {
            aspectRatio: "16:9",
          },
        }
      });

      let generatedImg: Buffer | null = null;

      if (response && response.candidates && response.candidates.length > 0) {
        const candidate = response.candidates[0];
        if (candidate.content && candidate.content.parts) {
          for (const part of candidate.content.parts) {
            if (part.inlineData && part.inlineData.data) {
              generatedImg = Buffer.from(part.inlineData.data, 'base64');
              break;
            }
          }
        }
      }

      if (!generatedImg) {
        return NextResponse.json(
          {
            success: false,
            error: "No image returned from Vertex AI",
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
        $inc: { credits: -cost },
        isProcessing: false,
        processingStartedAt: null
      });

      lockAcquired = false; // Mark as released

      return NextResponse.json({
        success: true,
        res: uploadedImgUrl,
      }, { status: 200 });

    } catch (processingError) {
      console.error("Processing error:", processingError);
      // Credits NOT deducted on failure
      throw processingError;
    }

  } catch (error) {
    console.error("Image generation error:", error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 500 });
  } finally {
    // GUARANTEED lock release in finally block
    if (lockAcquired && userId) {
      try {
        await User.findByIdAndUpdate(userId, {
          isProcessing: false,
          processingStartedAt: null
        });
        console.log(`Lock released for user ${userId}`);
      } catch (unlockError) {
        console.error(`CRITICAL: Failed to release lock for user ${userId}:`, unlockError);
        // Consider sending an alert here (email, Sentry, etc.)
      }
    }
  }
}