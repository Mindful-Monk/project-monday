/**
 * Shared hook for enhancing images.
 * Used by both EnhanceTabContent (standalone tab) and GeneratedImageDisplay (inline timeline).
 * Handles: image→base64 conversion, API call, polling via useJobPolling,
 * progress animation (0→90→100), error handling with humanizeError.
 *
 * For inline use (GeneratedImageDisplay), supports multiple concurrent enhances
 * via the `enhancingIds` set — each call gets its own jobId tracked by useJobPolling's internal Map.
 */

import { useState, useRef, useCallback } from 'react';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import { useJobPolling, JobError } from './useJobPolling';
import { humanizeError } from '@/lib/humanizeError';
import { imageUrlToBase64 } from '@/lib/imageUtils';

interface UseEnhanceJobOptions {
    /** Called when the enhance job completes successfully */
    onSuccess: (imageUrl: string, contextId?: string) => void;
    /** Called on error (optional — errorInfo state is always set) */
    onError?: (message: string) => void;
}

export function useEnhanceJob({ onSuccess, onError }: UseEnhanceJobOptions) {
    const [isLoading, setIsLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [errorInfo, setErrorInfo] = useState<JobError | null>(null);
    // Track which contextIds (e.g. timeline nodeIds) are currently enhancing
    const [enhancingContextIds, setEnhancingContextIds] = useState<Set<string>>(new Set());
    const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
    // Map jobId → contextId so onCompleted knows which node to update
    const jobContextMap = useRef<Map<string, string>>(new Map());
    const { update } = useSession();

    const cleanupProgress = useCallback(() => {
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
            progressIntervalRef.current = null;
        }
    }, []);

    const { startPolling } = useJobPolling({
        onCompleted: async (jobId, image) => {
            const contextId = jobContextMap.current.get(jobId);
            jobContextMap.current.delete(jobId);

            // Remove from enhancing set
            if (contextId) {
                setEnhancingContextIds(prev => {
                    const next = new Set(prev);
                    next.delete(contextId);
                    return next;
                });
            }

            // If no more active enhances, reset progress
            if (jobContextMap.current.size === 0) {
                cleanupProgress();
                setProgress(100);
                setIsLoading(false);
            }

            await update();

            if (image) {
                onSuccess(image.url, contextId);
            }
        },
        onFailed: (jobId, errorMsg) => {
            const contextId = jobContextMap.current.get(jobId);
            jobContextMap.current.delete(jobId);

            if (contextId) {
                setEnhancingContextIds(prev => {
                    const next = new Set(prev);
                    next.delete(contextId);
                    return next;
                });
            }

            if (jobContextMap.current.size === 0) {
                cleanupProgress();
                setIsLoading(false);
                setProgress(0);
            }

            setErrorInfo({ message: errorMsg, canRetry: true, variant: 'error' });
            onError?.(errorMsg);
        },
    });

    const startProgressAnimation = useCallback(() => {
        cleanupProgress();
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 90) { clearInterval(interval); return 90; }
                return prev + 1;
            });
        }, 600);
        progressIntervalRef.current = interval;
    }, [cleanupProgress]);

    const resetError = useCallback(() => {
        setErrorInfo(null);
    }, []);

    /**
     * Check if a specific context (e.g. timeline node) is currently enhancing.
     */
    const isEnhancing = useCallback((contextId: string): boolean => {
        return enhancingContextIds.has(contextId);
    }, [enhancingContextIds]);

    /**
     * Submit an enhance job.
     * @param imageSource - Either a base64 string or a URL (will be auto-converted)
     * @param contextId - Optional identifier (e.g. timeline nodeId) for tracking concurrent enhances
     */
    const submitEnhance = useCallback(async (
        imageSource: string,
        contextId?: string,
    ) => {
        // Prevent duplicate enhance on same context
        if (contextId && enhancingContextIds.has(contextId)) return;

        if (contextId) {
            setEnhancingContextIds(prev => new Set(prev).add(contextId));
        }

        setErrorInfo(null);

        // Only show global loading/progress if this is the first active enhance
        if (jobContextMap.current.size === 0) {
            setProgress(0);
            setIsLoading(true);
            startProgressAnimation();
        }

        try {
            // Convert URL to base64 if needed
            const base64 = imageSource.startsWith('data:')
                ? imageSource
                : await imageUrlToBase64(imageSource);
            if (!base64) throw new Error("Failed to process image");

            const res = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/api/enhanceImage`,
                { data: { faceImage: base64 } }
            );

            if (!res.data.success) throw new Error(res.data.message || "Enhancement failed");

            const jobId = res.data.jobId;
            if (!jobId) throw new Error("No job ID returned from server");

            // Track which context this job belongs to
            if (contextId) {
                jobContextMap.current.set(jobId, contextId);
            }

            startPolling(jobId);
        } catch (error: any) {
            // Remove from enhancing set on immediate failure
            if (contextId) {
                setEnhancingContextIds(prev => {
                    const next = new Set(prev);
                    next.delete(contextId);
                    return next;
                });
            }

            if (jobContextMap.current.size === 0) {
                cleanupProgress();
                setIsLoading(false);
            }

            const message = axios.isAxiosError(error)
                ? error.response?.data?.message || error.message
                : error.message || 'Enhancement failed. Please try again.';

            const httpStatus = axios.isAxiosError(error) ? error.response?.status : undefined;
            const isConcurrentLimit = httpStatus === 429;
            const friendlyMessage = humanizeError(message);

            setErrorInfo({
                message: friendlyMessage,
                canRetry: !isConcurrentLimit,
                variant: isConcurrentLimit ? 'warning' : 'error',
            });
            onError?.(friendlyMessage);
        }
    }, [enhancingContextIds, cleanupProgress, startProgressAnimation, startPolling, onError, update]);

    return {
        isLoading,
        progress,
        errorInfo,
        resetError,
        submitEnhance,
        isEnhancing,
    };
}
