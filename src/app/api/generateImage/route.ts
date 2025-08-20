import faceSwap from '@/lib/(imageGen)/faceSwap';
import { generatePrompt } from '@/lib/(imageGen)/generatePrompt';
import sendSeg from '@/lib/(imageGen)/sendSeg'
import uploadImgToS3 from '@/lib/uploadImgToS3';
import User from '@/models/user.model';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from '../auth/[...nextauth]/options';

export async function POST(request: NextRequest) {

  const { data } = await request.json();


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

    const userCredits = user.credits;

    const faceImage = data.faceImage;

    let cost
    if(faceImage){
      cost = 3;
    }
    else{
      cost=2
    }


    if (userCredits < cost || userCredits < 2) {
      return NextResponse.json({ success: false, message: "Not enough credits. Please buy credits" }, { status: 400 });
    }

    // Mark user as processing in database
    await User.findByIdAndUpdate(userId, { 
      isProcessing: true,
      processingStartedAt: new Date()
    });

    try {
      const response = await generatePrompt({data});
      const reply = response;

      // console.log("This is reply: ", reply)
      
      const aspectRatio = data.aspectRatio;
      const bufferImage = await sendSeg({ reply, aspectRatio });
      

      let generatedImg;
      if (data.faceImage === null || data.faceImage === undefined || data.faceImage.length < 1) {
        generatedImg = bufferImage;
      } else {
        console.log("Face Image Preview: ", faceImage?.substring(0, 30) || "No Image Data");
        generatedImg = await faceSwap({ bufferImage, faceImage });
      }

      const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({ generatedImg });
      const uploadedImgUrl = { originalImageUrl, compressedImageUrl };

      // Update user: deduct credits and clear processing flag
      await User.findByIdAndUpdate(userId, { 
        $inc: { credits: -cost },
        isProcessing: false,
        processingStartedAt: null
      });

      return NextResponse.json({
        success: true,
        res: uploadedImgUrl
      }, { status: 200 });

    } catch (processingError) {
      // Clear processing flag on error
      await User.findByIdAndUpdate(userId, { 
        isProcessing: false,
        processingStartedAt: null
      });
      throw processingError; // Re-throw to be caught by outer catch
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