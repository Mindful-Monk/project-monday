/**
 * Shared hook for editing images.
 * Used by both EditTabContent (standalone tab) and EditThumbnail (inline timeline editor).
 * Handles: API call, polling via useJobPolling, progress animation (0→90→100),
 * error handling with humanizeError, 429 variant detection, session refresh.
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import { useJobPolling, JobError } from './useJobPolling';
import { generationRequestError } from '@/lib/humanizeError';
import { imageUrlToBase64 } from '@/lib/imageUtils';
import type { ProjectSubmission } from '@/lib/projectValidation';

interface UseEditJobOptions {
    /** Called when the edit job completes successfully */
    onSuccess: (imageUrl: string, promptText: string, compressedUrl?: string) => void;
    /** Called on error (optional — errorInfo state is always set) */
    onError?: (message: string) => void;
}

export function useEditJob({ onSuccess, onError }: UseEditJobOptions) {
    const [isLoading, setIsLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [errorInfo, setErrorInfo] = useState<JobError | null>(null);
    const submittingRef = useRef(false);
    const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const lastPromptRef = useRef<string>('');
    const { update } = useSession();

    const cleanupProgress = useCallback(() => {
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
            progressIntervalRef.current = null;
        }
    }, []);

    // Polling hook — shared across all edit invocations
    const { startPolling } = useJobPolling({
        type: "edit",
        onCompleted: async (_jobId, image) => {
            submittingRef.current = false;
            cleanupProgress();
            setProgress(100);
            void update().catch(() => console.error("Could not refresh credit balance."));

            if (image) {
                onSuccess(image.url, lastPromptRef.current, image.compressedUrl || image.url);
            }
            setIsLoading(false);
        },
        onFailed: (_jobId, errorMsg, details) => {
            submittingRef.current = false;
            cleanupProgress();
            setIsLoading(false);
            setProgress(0);
            setErrorInfo(details ?? { message: errorMsg, canRetry: false, variant: 'error' });
            void update().catch(() => {});
            onError?.(errorMsg);
        },
    });

    const startProgressAnimation = useCallback((intervalMs = 600, increment = 1) => {
        cleanupProgress();
        const interval = setInterval(() => {
            setProgress((prev) => {
                // Cap at 99% — only reach 100% when job actually completes
                if (prev >= 99) { clearInterval(interval); return 99; }
                return prev + increment;
            });
        }, intervalMs);
        progressIntervalRef.current = interval;
    }, [cleanupProgress]);

    useEffect(() => cleanupProgress, [cleanupProgress]);

    const resetError = useCallback(() => {
        setErrorInfo(null);
    }, []);

    /**
     * Submit an edit job.
     * @param prompt - The edit instruction text
     * @param images - Array of base64 image strings (reference images uploaded by user)
     * @param initialImage - URL of the source image to edit (will be converted to base64)
     * @param aspectRatio - Optional aspect ratio for the edit (used by EditTabContent)
     */
    const submitEdit = useCallback(async (
        prompt: string,
        images: string[],
        initialImage?: string,
        aspectRatio?: string,
        project?: ProjectSubmission,
        options?: { transparentBackground?: boolean; displayTitle?: string },
    ) => {
        if (submittingRef.current) return;
        submittingRef.current = true;
        setProgress(0);
        setIsLoading(true);
        setErrorInfo(null);
        lastPromptRef.current = prompt;
        startProgressAnimation();

        try {
            // Prepare images: combine reference images + initial image
            let finalImages = [...images];
            if (initialImage) {
                const base64Initial = initialImage.startsWith('data:') || (project && initialImage.startsWith('https://'))
                    ? initialImage
                    : await imageUrlToBase64(initialImage);
                if (base64Initial) {
                    // Initial image goes first so the AI knows the target
                    finalImages = [base64Initial, ...finalImages.filter(img => img !== base64Initial)];
                }
            } else if (finalImages.length === 0) {
                throw new Error("No image provided to edit");
            }

            const payload = {
                textPrompt: prompt,
                images: finalImages,
                ...(aspectRatio ? { aspectRatio } : {}),
                ...(options?.transparentBackground ? { transparentBackground: true } : {}),
                ...(options?.displayTitle ? { displayTitle: options.displayTitle } : {}),
            };

            const res = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL || ''}/api/editingImage`,
                { data: payload, ...(project ? { project } : {}) }
            );

            if (res.data.jobId) {
                startPolling(res.data.jobId);
                void update().catch(() => {});
                return;
            }
            throw new Error("No job ID returned from server");
        } catch (error: any) {
            submittingRef.current = false;
            cleanupProgress();
            void update().catch(() => {});
            const httpStatus = axios.isAxiosError(error) ? error.response?.status : undefined;
            const isConcurrentLimit = httpStatus === 429;
            const friendly = generationRequestError(error);
            const friendlyMessage = friendly.message;

            // console.log("this is friendly error message:--------- ", friendlyMessage)


            setErrorInfo({
                message: friendlyMessage,
                canRetry: !isConcurrentLimit && friendly.canRetry,
                variant: isConcurrentLimit ? 'warning' : friendly.variant,
            });
            onError?.(friendlyMessage);
            setIsLoading(false);
        }
    }, [cleanupProgress, startProgressAnimation, startPolling, onError, update]);

    return {
        isLoading,
        progress,
        errorInfo,
        resetError,
        submitEdit,
    };
}
