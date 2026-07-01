import { useState, useCallback } from 'react';
import { ImageData, ApiResponse } from '../types';

export const useExploreImages = () => {
    const [images, setImages] = useState<ImageData[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchImages = useCallback(async (
        pageNumber: number,
        category: string = 'all',
        search: string = '',
        filters?: {
            modelVersion?: string;
            aspectRatio?: string;
            includePerson?: string;
            sortBy?: string;
        }
    ) => {
        if (pageNumber > totalPages && totalPages > 1) return;

        setLoading(true);
        setError(null);

        try {
            const modelVer = filters?.modelVersion || 'all';
            const aspect = filters?.aspectRatio || 'all';
            const person = filters?.includePerson || 'all';
            const sort = filters?.sortBy || 'newest';

            const queryParams = new URLSearchParams({
                page: String(pageNumber),
                category,
                search,
                modelVersion: modelVer,
                aspectRatio: aspect,
                includePerson: person,
                sortBy: sort,
            });

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || ''}/api/getExploreImages?${queryParams.toString()}`
            );

            if (!response.ok) {
                throw new Error(`Failed to fetch images: ${response.status}`);
            }

            const data: ApiResponse = await response.json();

            // console.log("This is data recieved: ", data)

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

    const resetImages = useCallback(() => {
        setImages([]);
        setPage(1);
        setTotalPages(1);
        setError(null);
    }, []);

    // Patch a single image's like state in-place (used for optimistic updates)
    const updateImageLike = useCallback((imageId: string, liked: boolean, likeCount: number) => {
        setImages(prev => prev.map(img =>
            img._id === imageId
                ? { ...img, isLikedByCurrentUser: liked, likeCount }
                : img
        ));
    }, []);

    return {
        images,
        page,
        totalPages,
        loading,
        error,
        setPage,
        fetchImages,
        resetImages,
        updateImageLike,
        setError
    };
};

export const useDownload = () => {
    const handleDownload = useCallback(async (url: string, fileName?: string) => {
        try {
            // Use the server-side download proxy to bypass CORS and force download
            const downloadUrl = `/api/download?url=${encodeURIComponent(url)}&filename=${encodeURIComponent(fileName || 'image')}`;
            const link = document.createElement('a');
            link.href = downloadUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Download proxy failed, falling back to direct open:', error);
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    }, []);

    return { handleDownload };
};