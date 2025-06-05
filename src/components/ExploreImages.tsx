'use client'
import { useEffect, useState } from 'react'
import ImagePopup from './ImagePopup';
import { ArrowDownToLine } from 'lucide-react';
import ImagePopupGeneratedImage from './ImagePopupGeneratedImage';
import formatTimestamp from '@/lib/formatTimestamp';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import handleDownload from '@/lib/handleDownload';
import { Button } from './ui/button';

interface Pagination {
    currentPage: number;
    totalPages: number;
    totalItems: number;
}

interface ImageData {
    _id: string;
    // Add other properties your images have
    [key: string]: any;
}

interface ApiResponse {
    message: string;
    success: boolean;
    data: ImageData[];
    pagination: Pagination;
    freshFetch?: boolean;
    cachedAt?: string;
}

const ExploreImages = () => {
    const [images, setImages] = useState<ImageData[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(1); // Keep track of current page for refresh

    async function fetchImages(pageNumber: number, isRefresh: boolean = false) {
        if (loading && !isRefresh) return; // Allow refresh even if loading
        if (!isRefresh && pageNumber > totalPages && totalPages > 0 && pageNumber !== 1) return;

        setLoading(true);

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/getExploreImages?page=${pageNumber}`,
                { next: { revalidate: 3600 } } // This tells Next.js server to cache for 1 hr
            );

            if (!res.ok) throw new Error("Failed to fetch community images");

            const json: ApiResponse = await res.json();

            // If it's a refresh of the first page or the very first load
            if (pageNumber === 1) {
                setImages(json.data);
            } else if (!isRefresh) { // Append only if not a refresh of current data
                setImages((prev) => [...prev, ...json.data]);
            } else { // isRefresh and not page 1 (though typically refresh is for page 1)
                // Decide how to handle refresh for other pages if necessary
                // For now, let's assume refresh primarily targets resetting to first page with new data
                setImages(json.data);
            }

            setTotalPages(json.pagination.totalPages);
            setCurrentPage(pageNumber); // Update current page
        } catch (error) {
            console.error("Error fetching community images:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchImages(1); // Fetch first page on component mount

        // Optional: Auto-refresh data every hour
        const intervalId = setInterval(() => {
            console.log("Refreshing images data after 1 hour...");
            fetchImages(1, true); // Fetch page 1 again, indicating it's a refresh
        }, 3600 * 1000); // 1 hour in milliseconds

        return () => clearInterval(intervalId); // Cleanup interval on component unmount
    }, []);

    return (
        <div>
            {images.length > 0 ? (
                <>
                    <div>
                        <span className='text-lg mx-2'>Explore</span>

                        <div className='mt-4 flex-wrap columns-2 md:columns-3 gap-3 px-1' >
                            {
                                images.map((item: any, index: number) => (
                                    <div className='mb-3 break-inside-avoid  overflow-hidden relative' key={index} >
                                        <ImagePopupGeneratedImage
                                            thumbnailSrc={item.compressedUrl}
                                            fullImageSrc={item.url}
                                            videoTitle={item.videoTitle!}
                                            createdDate={formatTimestamp(item.createdAt)}
                                            downloadLink={item.url}
                                            includeText={item.isTextOnThumbnail}
                                            textOnThumbnail={item.textOnThumbnail}
                                            includePerson={item.includePerson}
                                            style={item.style}
                                            aspectRatio={item.aspectRatio}
                                            customInstructions={item.customInstructions}
                                        />
                                        <div className='flex opacity-80 text-sm justify-between left-0 w-full'>
                                            <div className='flex items-center'>
                                        {/* <Avatar>
                                                <AvatarImage className='max-w-12' src={item.author.avatar} />
                                                <AvatarFallback>N</AvatarFallback>
                                            </Avatar> */}
                                            <span className='p-1 px-3 rounded-xl'>{item.author.name}</span>
                                            </div>
                                                <button className='flex gap-6 z-10' onClick={()=>handleDownload(item.url)} >
                                                <span className=' p-2 rounded-xl hover:bg-zinc-400/50 hover:cursor-pointer' ><ArrowDownToLine width={16} height={16} /></span>
                                                 </button>
                                            {/* <div className='absolute h-20 bg-gradient-to-b to-black/50 from-transparent bottom-0 left-0  rounded-2xl w-full' ></div> */}
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </>
            ) : (
                <div className="text-gray-500 text-center">
                    {loading && "Loading images..."}
                </div>
            )}
            <div className="flex justify-center my-6">
              <Button
                onClick={() => fetchImages(currentPage + 1)}
                disabled={loading}
                className='bg-gradient-to-br from-[#ffffff] via-[#ffffff] to-[#e0dfdf] opacity-80 hover:cursor-pointer hover:bg-gradient-to-br transition delay-50 duration-20 hover:from-[#b5b5b5] hover:via-[#aaaaab] hover:to-[#909090] text-black py-3 rounded-4xl px-6'
              >
                {loading ? "Loading..." : "Load More"}
              </Button>
            </div>
        </div>
    );
}
export default ExploreImages