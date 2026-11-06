import dbConnect from "@/dbConnect/dbConnect";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";
import GeneratedImageModel from "@/models/generatedImage.model";
import { galleryPage } from '@/lib/galleryQuery';

export async function GET(request: Request) {
    try {
        // Get session and user ID
        const session = await getServerSession(authOptions);
        const userId = session?.user?.id;

        if (!userId) {
            return NextResponse.json({ success: false, message: 'User not authenticated' }, { status: 401 });
        }

        const {searchParams} =  new URL(request.url)
        const parsedPage = galleryPage(searchParams);
        if (!parsedPage.success) return NextResponse.json({ success: false, message: 'Invalid page' }, { status: 400 });
        const page = parsedPage.data;
        const limit = 6;
        const skip = (page - 1) * limit

        // Fetch all images where userId matches the session user
        await dbConnect();
        const [images, totalImages] = await Promise.all([GeneratedImageModel.find({ userId })
        .sort({ createdAt: -1 }) // Sort by recent (newest first)
        .skip(skip)
        .limit(limit), GeneratedImageModel.countDocuments({ userId })]);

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
            { status: 200, headers: { 'Cache-Control': 'private, no-store' } }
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
