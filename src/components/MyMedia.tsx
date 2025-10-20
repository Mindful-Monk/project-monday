'use client'
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { X, AlertCircle, Loader2 } from 'lucide-react';
import ImageModal from './ImageModal';
import { ImageData } from '@/types';
import MasonryGrid from './MasonryGrid';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';
import OptimizedImage from './OptimizedImage';

interface Pagination {
    currentPage: number;
    totalPages: number;
    totalItems: number;
}

interface ApiResponse {
    message: string;
    success: boolean;
    data: ImageData[];
    pagination: Pagination;
}

// Main Component
const MyMedia: React.FC = () => {
    const [images, setImages] = useState<ImageData[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedImage, setSelectedImage] = useState<ImageData | null>(null);
    const observerRef = useRef<IntersectionObserver | null>(null);

    const { loaderRef } = useIntersectionObserver({
        loading,
        page,
        totalPages,
        onIntersect: () => setPage(prev => prev + 1)
    });


    const fetchImages = useCallback(async (pageNumber: number) => {
        if (pageNumber > totalPages && totalPages > 1) return;

        setLoading(true);
        setError(null);

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/getMyMedia?page=${pageNumber}`,
            );

            if (!response.ok) {
                throw new Error(`Failed to fetch images: ${response.status}`);
            }

            const data: ApiResponse = await response.json();

            if (!data.success) {
                throw new Error(data.message || 'Failed to fetch images');
            }

            setTotalPages(data.pagination.totalPages);
            setImages((prevImages) => {
                const existingIds = new Set(prevImages.map(img => img._id));
                const newImages = data.data.filter(img => !existingIds.has(img._id));
                return [...prevImages, ...newImages];
            });
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
            setError(errorMessage);
            console.error('Error fetching images:', err);
        } finally {
            setLoading(false);
        }
    }, [totalPages]);

    // Initial fetch
    useEffect(() => {
        fetchImages(1);
    }, []);

    // Fetch new page
    useEffect(() => {
        if (page > 1) {
            fetchImages(page);
        }
    }, [page, fetchImages]);

    const memoizedImages = useMemo(() => images, [images]);

    if (error && images.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="text-red-500 mb-4" size={48} />
                <p className="text-red-500 text-center">{error}</p>
                <button
                    onClick={() => {
                        setError(null);
                        setPage(1);
                        fetchImages(1);
                    }}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className='flex mx-4 my-4'>

            <div className="container mx-auto px-4 py-6">
                <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
                    My Creations
                </h1>

                <MasonryGrid>
                    {memoizedImages.map((image) => (
                        <div key={image._id} className="mb-4 group">
                            <div className="relative">
                                <OptimizedImage
                                    src={image.compressedUrl}
                                    alt={image.videoTitle}
                                    className="cursor-pointer w-full shadow-md overflow-hidden rounded-sm"
                                    onClick={() => setSelectedImage(image)}
                                />
                            </div>
                        </div>
                    ))}
                </MasonryGrid>

                {loading ?
                    <div className="flex justify-center items-center py-8">
                        <Loader2 className="animate-spin mr-2" size={24} />
                        <span>Loading more images...</span>
                    </div> : images.length == 0 ? <div className="flex justify-center items-center py-8">
                        <span className='text-gray-500/30 font-bold text-4xl'>Your generated thumbnails will show here...</span>
                    </div> : ""

                }
                {error && images.length > 0 && (
                    <div className="text-center py-4 text-red-500">
                        {error}
                    </div>
                )}

                <div ref={loaderRef} className="h-px" />

                {selectedImage && (
                    <ImageModal
                        image={selectedImage}
                        isOpen={!!selectedImage}
                        onClose={() => setSelectedImage(null)}
                    />
                )}
            </div>
        </div>
    );
};

export default MyMedia;