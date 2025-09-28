import dbConnect from "@/dbConnect/dbConnect";
import { NextResponse } from "next/server";
import GeneratedImage from "@/models/generatedImage.model";
import User from "@/models/user.model";

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
}


export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10); // Default to page 1
    const category = searchParams.get("category") || "all"; // Default to all
    const limit = 36; // Number of images per page
    const skip = (page - 1) * limit; // Calculate how many documents to skip

    // console.log('This is api cateogry', category)

    const images = await GeneratedImage.aggregate([
      {
        $match: {
          showInExplore: true,
          isPrivate: false,
          ...(category === "all"
            ? {
                $or: [
                  { category: "all" },
                  { category: { $exists: false } },
                  { category: null }
                ]
              }
            : { category: category || null })
      }
      },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $lookup: {
          from: User.collection.name, // Name of the users collection
          localField: "userId",       // Field in GeneratedImage model
          foreignField: "_id",        // Field in User model
          as: "authorDetails"         // Output array field name
        }
      },
      {
        $unwind: { // Deconstructs the authorDetails array
          path: "$authorDetails",
          preserveNullAndEmptyArrays: true // Keep images even if author is not found (optional, for robustness)
        }
      },
      {
        $addFields: { // Add new fields or overwrite existing ones
          author: {
            name: "$authorDetails.name",
            avatar: "$authorDetails.avatar"
          }
        }
      },
      {
        $project: { // Remove the temporary authorDetails array if desired
          authorDetails: 0 // Exclude this field
        }
      }
    ]);

    const totalImages = await GeneratedImage.countDocuments({
      showInExplore: true,
      isPrivate: false

    });

    const paginationData: Pagination = {
      currentPage: page,
      totalPages: Math.ceil(totalImages / limit),
      totalItems: totalImages,
    };

    // console.log("This is data to be sent from api: ", images)

    return NextResponse.json(
      {
        message: "Images fetched successfully",
        success: true,
        data: images,
        pagination: paginationData,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error fetching images:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    return NextResponse.json(
      {
        message: `Error fetching images: ${errorMessage}`,
        success: false,
      },
      { status: 500 } // Changed to 500 for server-side errors
    );
  }
}