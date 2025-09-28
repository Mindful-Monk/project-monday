import { useEffect, useRef } from 'react';

interface UseIntersectionObserverProps {
    loading: boolean;
    page: number;
    totalPages: number;
    onIntersect: () => void;
}

export const useIntersectionObserver = ({
    loading,
    page,
    totalPages,
    onIntersect
}: UseIntersectionObserverProps) => {
    const loaderRef = useRef<HTMLDivElement>(null);
    const observerRef = useRef<IntersectionObserver | null>(null);

    useEffect(() => {
        if (observerRef.current) observerRef.current.disconnect();

        observerRef.current = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;
                if (entry.isIntersecting && !loading && page < totalPages) {
                    onIntersect();
                }
            },
            { threshold: 0.1, rootMargin: '140px' }
        );

        const currentLoader = loaderRef.current;
        if (currentLoader && observerRef.current) {
            observerRef.current.observe(currentLoader);
        }

        return () => {
            if (observerRef.current) observerRef.current.disconnect();
        };
    }, [loading, page, totalPages, onIntersect]);

    return { loaderRef };
};