import { useState, useCallback, useEffect, useRef } from 'react';
import type { ImageData, ApiResponse } from '@/types';

interface GalleryFilters {
    modelVersion?: string;
    aspectRatio?: string;
    includePerson?: string;
    sortBy?: string;
}

/** Shared pagination with cancellation and protection against stale filter responses. */
export const useExploreImages = (endpoint = '/api/getExploreImages') => {
    const [images, setImages] = useState<ImageData[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const activeRequest = useRef<{ key: string; controller: AbortController } | null>(null);

    useEffect(() => () => {
        activeRequest.current?.controller.abort();
        activeRequest.current = null;
    }, [endpoint]);

    const fetchImages = useCallback(async (
        pageNumber: number,
        category = 'all',
        search = '',
        filters?: GalleryFilters,
    ) => {
        const query = new URLSearchParams({
            page: String(pageNumber), category, search,
            modelVersion: filters?.modelVersion || 'all',
            aspectRatio: filters?.aspectRatio || 'all',
            includePerson: filters?.includePerson || 'all',
            sortBy: filters?.sortBy || 'newest',
        });
        const key = `${process.env.NEXT_PUBLIC_API_URL || ''}${endpoint}?${query}`;
        if (activeRequest.current?.key === key) return;
        activeRequest.current?.controller.abort();
        const controller = new AbortController();
        activeRequest.current = { key, controller };
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(key, { signal: controller.signal, cache: 'no-store' });
            if (!response.ok) throw new Error(`Failed to fetch images: ${response.status}`);
            const data: ApiResponse = await response.json();
            if (!data.success) throw new Error(data.message || 'Failed to fetch images');
            if (controller.signal.aborted || activeRequest.current?.controller !== controller) return;

            setTotalPages(data.pagination.totalPages);
            setImages(previous => {
                if (pageNumber === 1) return data.data;
                const existingIds = new Set(previous.map(image => image._id));
                return [...previous, ...data.data.filter(image => !existingIds.has(image._id))];
            });
        } catch (error) {
            if (!controller.signal.aborted && activeRequest.current?.controller === controller) {
                setError(error instanceof Error ? error.message : 'Failed to fetch images');
            }
        } finally {
            if (activeRequest.current?.controller === controller) {
                activeRequest.current = null;
                setLoading(false);
            }
        }
    }, [endpoint]);

    const resetImages = useCallback(() => {
        activeRequest.current?.controller.abort();
        activeRequest.current = null;
        setImages([]);
        setPage(1);
        setTotalPages(1);
        setLoading(false);
        setError(null);
    }, []);

    const updateImageLike = useCallback((imageId: string, liked: boolean, likeCount: number) => {
        setImages(previous => previous.map(image => image._id === imageId
            ? { ...image, isLikedByCurrentUser: liked, likeCount }
            : image));
    }, []);

    return { images, page, totalPages, loading, error, setPage, fetchImages, resetImages, updateImageLike, setError };
};
