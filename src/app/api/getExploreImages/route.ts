import dbConnect from "@/dbConnect/dbConnect";
import { NextResponse } from "next/server";
import GeneratedImage from "@/models/generatedImage.model";

// Define types for the cache
interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
}

interface ImageCache {
  lastFetchTime: number;
  data: any[] | null;
  pagination: Pagination | null;
}

// Initialize cache with proper types
let imageCache: ImageCache = {
  lastFetchTime: 0,
  data: null,
  pagination: null
};

const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10); // Default to page 1
    const limit = 36; // Number of images per page
    const skip = (page - 1) * limit; // Calculate how many documents to skip
    
    const currentTime = Date.now();
    
    // Check if we have valid cached data for this page
    if (
      imageCache.data && 
      imageCache.pagination &&
      imageCache.lastFetchTime > 0 && 
      currentTime - imageCache.lastFetchTime < CACHE_DURATION &&
      page === imageCache.pagination.currentPage
    ) {
      // Return cached data if it's less than 24 hours old
      return NextResponse.json(
        {
          message: "Images fetched from cache",
          success: true,
          data: imageCache.data,
          pagination: imageCache.pagination,
          cachedAt: new Date(imageCache.lastFetchTime).toISOString(),
        },
        { status: 200 }
      );
    }

    // If cache expired or we don't have data for this page, fetch fresh data
    const images = await GeneratedImage.aggregate([
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
    ]);

    const totalImages = await GeneratedImage.countDocuments();
    
    const paginationData: Pagination = {
      currentPage: page,
      totalPages: Math.ceil(totalImages / limit),
      totalItems: totalImages,
    };
    
    // Update cache with new data
    imageCache = {
      lastFetchTime: currentTime,
      data: images,
      pagination: paginationData
    };

    return NextResponse.json(
      {
        message: "Images fetched successfully",
        success: true,
        data: images,
        pagination: paginationData,
        freshFetch: true,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching images:", error);

    return NextResponse.json(
      {
        message: "Error fetching images",
        success: false,
      },
      { status: 400 }
    );
  }
}