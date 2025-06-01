import dbConnect from "@/dbConnect/dbConnect";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/models/user.model";
import GeneratedImage from "@/models/generatedImage.model";
import { NextRequest, NextResponse } from "next/server";
import mongoose from 'mongoose'; // Import mongoose for session/transactions

// Define constants for better readability and maintainability
// const IMAGE_GENERATION_COST = 2;

export async function POST(request: NextRequest) {
  // Ensure database connection is established.
  // dbConnect is typically designed to connect only if not already connected.
  await dbConnect();

  // Start a Mongoose session for transactional operations.
  // This ensures atomicity for credit decrement and image saving.
  const session = await mongoose.startSession();
  session.startTransaction(); // Begin the transaction

  try {
    const { uploadedImgUrl, gptData, IMAGE_GENERATION_COST } = await request.json();

    console.log("This is uploadedImgUrl in saveImgToDB api: ", uploadedImgUrl)

    const { originalImageUrl, compressedImageUrl } = uploadedImgUrl

    // Get user session
    const nextAuthSession = await getServerSession(authOptions);
    const userId = nextAuthSession?.user?.id; // Optional chaining for safety

    if (!userId) {
      // Abort transaction if user is not authenticated
      await session.abortTransaction();
      session.endSession();
      return NextResponse.json(
        {
          message: "User not authenticated. Please log in.",
          success: false,
        },
        { status: 401 } // 401 Unauthorized status
      );
    }

    // --- Check for Insufficient Credits BEFORE attempting to update ---
    const user = await User.findById(userId).session(session); // Use session for this find operation

    if (!user) {
      await session.abortTransaction();
      session.endSession();
      return NextResponse.json(
        {
          message: "User not found.",
          success: false,
        },
        { status: 404 } // 404 Not Found status
      );
    }

    if (user.credits < IMAGE_GENERATION_COST) {
      await session.abortTransaction();
      session.endSession();
      return NextResponse.json(
        {
          message: `Insufficient credits. You need ${IMAGE_GENERATION_COST} credits.`,
          success: false,
        },
        { status: 403 } // 403 Forbidden status for insufficient resources
      );
    }

    // Update the user document: Decrement credits
    // We use findByIdAndUpdate with the session
    const savedUserResponse = await User.findByIdAndUpdate(
      userId,
      {
        $inc: { credits: -IMAGE_GENERATION_COST }, // Decrement credits by the defined cost
      },
      { new: true, session: session } // Return updated document and pass the session
    );

    // This check is largely redundant if the `user.credits` check above passes,
    // but good for defensive programming in case of concurrent updates.
    if (!savedUserResponse) {
      await session.abortTransaction();
      session.endSession();
      return NextResponse.json(
        {
          message: "Failed to update user credits. User might not exist.",
          success: false,
        },
        { status: 500 } // Internal server error
      );
    }

    // Save a new image document in GeneratedImageModel
    const newImage = new GeneratedImage({
      userId: userId, // Assign the user ID
      url: originalImageUrl,
      compressedUrl: compressedImageUrl,
      videoTitle: gptData.videoTitle,
      isTextOnThumbnail: gptData.includeText,
      textOnThumbnail: gptData.textOnThumbnail,
      includePerson: gptData.includePerson,
      style: gptData.style,
      aspectRatio: gptData.aspectRatio,
      customInstruction: gptData.customInstruction,
      modelVersion: "1", // Assuming '1' is the correct model version
      isPrivate: false,
    });

    await newImage.save({ session: session }); // Pass the session to the save operation

    // If all operations succeed, commit the transaction
    await session.commitTransaction();
    session.endSession(); // End the session

    return NextResponse.json(
      {
        message: "New image saved successfully and credits updated.",
        success: true,
      },
      { status: 201 } // 201 Created status
    );
  } catch (error: unknown) { // Use 'unknown' for better type safety
    // If any error occurs, abort the transaction to revert changes
    await session.abortTransaction();
    session.endSession(); // End the session

    console.error("Error saving image:", error); // Log the full error on the server

    let errorMessage = "An unexpected error occurred.";
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'object' && error !== null && 'message' in error) {
        errorMessage = (error as { message: string }).message;
    }


    return NextResponse.json(
      {
        message: "Error saving image or updating credits.",
        success: false,
        error: errorMessage, // Only return the error message to the client
      },
      { status: 400 } // 400 Bad Request for client-side issues or general error
    );
  }
}