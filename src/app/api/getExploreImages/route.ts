import dbConnect from "@/dbConnect/dbConnect";
import { NextResponse } from "next/server";
import GeneratedImage from "@/models/generatedImage.model";
import User from "@/models/user.model";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import mongoose from "mongoose";

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
}


export async function GET(request: Request) {
  try {
    await dbConnect();

    // Optional auth — used to compute isLikedByCurrentUser
    const session = await getServerSession(authOptions);
    const currentUserId = session?.user?.id
      ? new mongoose.Types.ObjectId(session.user.id)
      : null;

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10); // Default to page 1
    const category = searchParams.get("category") || "all"; // Default to all
    const search = searchParams.get("search") || ""; // Search term
    const modelVersion = searchParams.get("modelVersion") || "all"; // Model version filter
    const aspectRatio = searchParams.get("aspectRatio") || "all"; // Aspect ratio filter
    const includePerson = searchParams.get("includePerson") || "all"; // Person filter
    const sortBy = searchParams.get("sortBy") || "newest"; // Sort by filter
    const limit = 36; // Number of images per page
    const skip = (page - 1) * limit; // Calculate how many documents to skip

    // Construct unified query filter for aggregate match and countDocuments
    const queryFilter: any = {
      showInExplore: true,
      // isPrivate: false,
    };

    if (category === "all") {
      queryFilter.$or = [
        { category: "all" },
        { category: { $exists: false } },
        { category: null }
      ];
    } else {
      queryFilter.category = category || null;
    }

    if (modelVersion !== "all") {
      queryFilter.modelVersion = modelVersion;
    }

    if (aspectRatio !== "all") {
      queryFilter.aspectRatio = aspectRatio;
    }

    if (includePerson !== "all") {
      queryFilter.includePerson = includePerson;
    }

    if (search) {
      const searchConditions = [
        { videoTitle: { $regex: search, $options: "i" } },
        { textOnThumbnail: { $regex: search, $options: "i" } },
        { customInstruction: { $regex: search, $options: "i" } }
      ];

      if (queryFilter.$or) {
        queryFilter.$and = [
          { $or: queryFilter.$or },
          { $or: searchConditions }
        ];
        delete queryFilter.$or;
      } else {
        queryFilter.$or = searchConditions;
      }
    }

    const sortOrder = sortBy === "oldest" ? 1 : -1;

    const images = await GeneratedImage.aggregate([
      { $match: queryFilter },
      { $sort: { pinnedOrder: -1, createdAt: sortOrder } },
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
        $addFields: {
          author: {
            name: "$authorDetails.name",
            avatar: "$authorDetails.avatar"
          },
          likeCount: { $size: { $ifNull: ["$likedBy", []] } },
          isLikedByCurrentUser: currentUserId
            ? { $in: [currentUserId, { $ifNull: ["$likedBy", []] }] }
            : false,
        }
      },
      {
        $project: {
          authorDetails: 0,
          likedBy: 0,  // Never expose full likedBy array to clients
        }
      }
    ]);

    const totalImages = await GeneratedImage.countDocuments(queryFilter);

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
