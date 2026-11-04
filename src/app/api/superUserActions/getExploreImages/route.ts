import dbConnect from "@/dbConnect/dbConnect";
import { NextResponse } from "next/server";
import GeneratedImage from "@/models/generatedImage.model";
import User from "@/models/user.model";
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/options';
import { galleryPage } from '@/lib/galleryQuery';

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
}


export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.isSuperUser) {
      return NextResponse.json({ success: false, message: 'Forbidden – Not a superuser' }, { status: 403, headers: { 'Cache-Control': 'private, no-store' } });
    }
    const { searchParams } = new URL(request.url);
    const parsedPage = galleryPage(searchParams);
    if (!parsedPage.success) {
      return NextResponse.json({ success: false, message: 'Invalid page' }, { status: 400 });
    }
    const page = parsedPage.data;
    await dbConnect();
    const limit = 36; // Number of images per page
    const skip = (page - 1) * limit; // Calculate how many documents to skip
    
    const [images, totalImages] = await Promise.all([GeneratedImage.aggregate([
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
            authorDetails: 0, // Exclude this field
            likedBy: 0,
        }
    }
    ]), GeneratedImage.countDocuments({})]);
    
    const paginationData: Pagination = {
      currentPage: page,
      totalPages: Math.ceil(totalImages / limit),
      totalItems: totalImages,
    };

    return NextResponse.json(
      {
        message: "Images fetched successfully",
        success: true,
        data: images,
        pagination: paginationData,
      },
      { status: 200, headers: { 'Cache-Control': 'private, no-store' } }
    );

  } catch (error) {
    console.error("Error fetching images:", error);
    return NextResponse.json(
      {
        message: 'Error fetching images',
        success: false,
      },
      { status: 500 } // Changed to 500 for server-side errors
    );
  }
}
