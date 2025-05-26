'use client'
import { useEffect, useState } from 'react'
import ImagePopup from './ImagePopup';
import { ArrowDownToLine } from 'lucide-react';
import ImagePopupGeneratedImage from './ImagePopupGeneratedImage';
import formatTimestamp from '@/lib/formatTimestamp';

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


    async function fetchImages(pageNumber: number) {
        if (loading || (pageNumber > totalPages && totalPages > 0)) return;
        setLoading(true);

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/getExploreImages?page=${pageNumber}`
            );

            if (!res.ok) throw new Error("Failed to fetch community images");

            const json: ApiResponse = await res.json();

            if (pageNumber === 1) {
                setImages(json.data); // Replace images for first page
            } else {
                setImages((prev) => [...prev, ...json.data]); // Append new images for subsequent pages
            }

            setTotalPages(json.pagination.totalPages); // Update total pages
        } catch (error) {
            console.error("Error fetching community images:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchImages(1); // Fetch first page on component mount
    }, []);

    return (
        <div>
            {images.length > 0 ? (
                <>
                    <div>
                        <span className='text-lg mx-2'>Explore</span>

                        <div className='mt-4 columns-2 md:columns-3 gap-3 px-1' >
                            {
                                images.map((item: any, index: number) => (
                                    <div className='mb-3 break-inside-avoid rounded-2xl overflow-hidden relative' key={index} >
                                        <ImagePopupGeneratedImage
                                            thumbnailSrc={item.url}
                                                                               fullImageSrc={item.url}
                                                                               videoTitle={item.videoTitle!}
                                                                               createdDate={formatTimestamp(item.createdAt)}
                                                                               downloadLink={item.url}
                                                                               includeText={item.includeText}
                                                                               textOnThumbnail={item.textOnThumbnail}
                                                                               includePerson={item.includePerson}
                                                                               style={item.style}
                                                                               aspectRatio={item.aspectRatio}
                                                                               customInstructions={item.customInstructions}
                                        />
                                        <div className='flex py-1 px-4 text-sm justify-between absolute bottom-0 left-0 w-full'>
                                            <span className='p-1 px-3 rounded-xl hover:bg-gray-600 hover:cursor-pointer'>Down</span>
                                            <div className='flex gap-6' >
                                                <span className=' p-1 rounded-xl hover:bg-gray-600 hover:cursor-pointer' ><ArrowDownToLine width={20} height={20} /></span>
                                            </div>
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
        </div>
    );
}
export default ExploreImages