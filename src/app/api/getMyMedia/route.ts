import dbConnect from "@/dbConnect/dbConnect";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";
import GeneratedImageModel from "@/models/generatedImage.model";

export async function GET(request: Request) {
    try {
        // Establish database connection
        await dbConnect();

        // Get session and user ID
        const session = await getServerSession(authOptions);
        const userId = session?.user.id;

        if (!userId) {
            throw new Error('User not authenticated');
        }

        const {searchParams} =  new URL(request.url)
        const page = parseInt(searchParams.get("page") || '1', 10) // Default to page 1
        const limit = 6;
        const skip = (page - 1) * limit

        // Fetch all images where userId matches the session user
        const images = await GeneratedImageModel.find({ userId })
        .sort({ createdAt: -1 }) // Sort by recent (newest first)
        .skip(skip)
        .limit(limit);

        const totalImages = await GeneratedImageModel.countDocuments({ userId });

        return NextResponse.json(
            {
                message: 'Images fetched successfully',
                success: true,
                data: images,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalImages / limit),
                    totalItems: totalImages,
                  },
            },
            { status: 200 } // Use 200 for successful data retrieval
        );

    } catch (error) {
        console.error('Error fetching images:', error);

        return NextResponse.json(
            {
                message: 'Error fetching images',
                success: false,
            },
            { status: 400 }
        );
    }
}
