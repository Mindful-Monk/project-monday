import { useState, useCallback } from 'react';
import { ImageData, ApiResponse } from '../types';

export const useExploreImages = () => {
    const [images, setImages] = useState<ImageData[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchImages = useCallback(async (pageNumber: number, category: string = 'all') => {
        if (pageNumber > totalPages && totalPages > 1) return;

        setLoading(true);
        setError(null);

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || ''}/api/getExploreImages?page=${pageNumber}&category=${category}`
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

    return {
        images,
        page,
        totalPages,
        loading,
        error,
        setPage,
        fetchImages,
        resetImages,
        setError
    };
};

export const useDownload = () => {
    const handleDownload = useCallback(async (url: string, fileName?: string) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = fileName || 'image.jpg';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error('Download failed:', error);
        }
    }, []);

    return { handleDownload };
};