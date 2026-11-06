import { useEffect, useRef } from 'react';

interface UseIntersectionObserverProps {
    loading: boolean;
    page: number;
    totalPages: number;
    onIntersect: () => void;
    rootMargin?: string;
}

export const useIntersectionObserver = ({ loading, page, totalPages, onIntersect, rootMargin = '800px' }: UseIntersectionObserverProps) => {
    const loaderRef = useRef<HTMLDivElement>(null);
    const callback = useRef(onIntersect);
    useEffect(() => { callback.current = onIntersect; }, [onIntersect]);
    useEffect(() => {
        const target = loaderRef.current;
        if (!target || loading || page >= totalPages) return;
        let triggered = false;
        const observer = new IntersectionObserver(([entry]) => {
            // Several entries can arrive before React commits the loading state.
            if (entry?.isIntersecting && !triggered) {
                triggered = true;
                callback.current();
            }
        }, { threshold: 0.1, rootMargin });
        observer.observe(target);
        return () => { triggered = true; observer.disconnect(); };
    }, [loading, page, totalPages, rootMargin]);
    return { loaderRef };
};
