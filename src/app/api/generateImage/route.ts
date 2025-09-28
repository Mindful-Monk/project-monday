import { generatePrompt } from '@/lib/(imageGen)/generatePrompt';
import sendSeg from '@/lib/(imageGen)/sendSeg'
import uploadImgToS3 from '@/lib/uploadImgToS3';
import User from '@/models/user.model';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from '../auth/[...nextauth]/options';

export async function POST(request: NextRequest) {

  const { data } = await request.json();
  const cost = 2;

  try {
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

    // Check free usage limit for V1
    const DAILY_FREE_LIMIT = process.env.DAILY_IMAGE_EDIT_LIMIT || "2";
    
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
      resetAt.setUTCHours(24, 0, 0, 0); // midnight UTC

      // Case 1: User still within free daily limit
      if (user.imageEditUsed < DAILY_FREE_LIMIT) {
        return { success: true, usedCredits: false };
      }

      if (user.credits >= cost) {
        return {
          success: true,
          usedCredits: true,
          cost: cost,
          message: "Free limit reached, used credits instead."
        };
      }
        
      return {
        success: false,
        error: `Your daily limit resets at ${resetAt.toLocaleString()}, or buy credits to continue generating.`,
      };
    }

    const usage = await checkUsageLimit(user);
    if (!usage.success) {
      return NextResponse.json(usage, { status: 403 });
    }

    // Mark user as processing in database
    await User.findByIdAndUpdate(userId, { 
      isProcessing: true,
      processingStartedAt: new Date()
    });

    try {
      const res = await generatePrompt({data});
      const reply = res.prompt;
      const category = res.category;

      // console.log("This is chat gpt received from the generatePrompt in generateImage api: ", reply)
      
      const aspectRatio = data.aspectRatio;
      const generatedImg = await sendSeg({ reply, aspectRatio });

      const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({ generatedImg });
      const uploadedImgUrl = { originalImageUrl, compressedImageUrl };

      // Update user: deduct credits only if used, increment usage counter, and clear processing flag
      const updateData: any = {
        $inc: { imageEditUsed: 1 },
        isProcessing: false,
        processingStartedAt: null
      };
      
      if (usage.usedCredits) {
        updateData.$inc.credits = -cost;
      }
      
      await User.findByIdAndUpdate(userId, updateData);

      return NextResponse.json({
        success: true,
        res: uploadedImgUrl,
        category: category
      }, { status: 200 });

    } catch (processingError) {
      await User.findByIdAndUpdate(userId, { 
        isProcessing: false,
        processingStartedAt: null
      });
      throw processingError;
    }

  } catch (error) {
    console.log(error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 400 });
  }
}

// Optional: Cleanup function to handle stuck processing states
// You might want to run this periodically or on server startup
// export async function cleanupStuckProcessing() {
//   const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
  
//   await User.updateMany(
//     { 
//       isProcessing: true, 
//       processingStartedAt: { $lt: fifteenMinutesAgo } 
//     },
//     { 
//       isProcessing: false, 
//       processingStartedAt: null 
//     }
//   );
// }