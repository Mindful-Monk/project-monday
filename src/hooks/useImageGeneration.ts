// Custom hook for handling image generation logic
// Uses useJobPolling for all polling needs

import { useState, useRef, useCallback } from 'react';
import axios from 'axios';
import { FormData, generateImage } from '@/lib/api/thumbnailGenerateApi';
import { useJobPolling, JobError } from './useJobPolling';
import { humanizeError } from '@/lib/humanizeError';

interface UseImageGenerationProps {
    onSuccess: (formData: FormData, originalUrl: string, compressedUrl: string) => void;
    onError: (message: string) => void;
    updateSession: () => Promise<any>;
    showSuccessToast: (message: string) => void;
}

export const useImageGeneration = ({
    onSuccess,
    onError,
    updateSession,
    showSuccessToast,
}: UseImageGenerationProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [errorInfo, setErrorInfo] = useState<JobError | null>(null);

    const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const currentAspectRatioRef = useRef<string | undefined>(undefined);
    const currentModelVersionRef = useRef<string | undefined>(undefined);

    const cleanupProgress = useCallback(() => {
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
            progressIntervalRef.current = null;
        }
    }, []);

    const resetError = useCallback(() => {
        setErrorInfo(null);
    }, []);

    // Job polling hook
    const { startPolling, clearJob } = useJobPolling({
        onCompleted: async (jobId, image) => {
            cleanupProgress();
            setProgress(100); // Real 100% — job is actually done
            await updateSession();

            if (image) {
                onSuccess(
                    { aspectRatio: currentAspectRatioRef.current, modelVersion: currentModelVersionRef.current } as FormData,
                    image.url,
                    image.compressedUrl || image.url
                );
                showSuccessToast("Thumbnail generated successfully!");
            } else {
                showSuccessToast("Image generated successfully! Check your library.");
            }

            setIsLoading(false);
        },
        onFailed: (jobId, errorMsg) => {
            cleanupProgress();
            setIsLoading(false);
            setProgress(0);
            setErrorInfo({ message: errorMsg, canRetry: true, variant: 'error' });
            onError(errorMsg);
        },
    });

    const getProgressInterval = (modelVersion: string, hasFaceImage: boolean, hasStyleImage: boolean, hasReferenceImages: boolean): number => {
        if (modelVersion === "V1") return hasFaceImage ? 1400 : 600;
        if (modelVersion === "V2_Fast") return hasFaceImage ? 700 : 300;
        if (modelVersion === "V2") return hasFaceImage ? 1000 : 700;
        if (modelVersion === "V3") return hasFaceImage ? 800 : 700;
        if (modelVersion === "V4" || modelVersion === "V4_mini") return (hasFaceImage || hasStyleImage || hasReferenceImages) ? 1000 : 800;
        return 700;
    };

    const startProgressAnimation = (intervalMs: number) => {
        cleanupProgress();
        const interval = setInterval(() => {
            setProgress((prev) => {
                // Cap at 99% — only reach 100% when job actually completes
                if (prev >= 99) {
                    clearInterval(interval);
                    return 99;
                }
                return prev + 1;
            });
        }, intervalMs);
        progressIntervalRef.current = interval;
    };

    const submitGeneration = async (data: FormData) => {
        setProgress(0);
        setIsLoading(true);
        setErrorInfo(null);
        currentAspectRatioRef.current = data.aspectRatio;
        currentModelVersionRef.current = data.modelVersion;

        const hasFaceImage = !!(data.faceImages && data.faceImages.length > 0);
        const hasStyleImage = !!(data.styleImages && data.styleImages.length > 0);
        const hasReferenceImages = !!(data.referenceImages);
        const intervalMs = getProgressInterval(data.modelVersion, hasFaceImage, hasStyleImage, hasReferenceImages);
        startProgressAnimation(intervalMs);

        try {
            const res = await generateImage(data);
            if (res.jobId) {
                startPolling(res.jobId, data.aspectRatio);
                return;
            }
            throw new Error("No job ID returned from server");
        } catch (error: any) {
            cleanupProgress();
            console.error('Generation Error:', error.response?.data || error.message);

            const message = axios.isAxiosError(error)
                ? error.response?.data?.message || error.message
                : error.message || 'Internal server error. Please try again.';

            const httpStatus = axios.isAxiosError(error) ? error.response?.status : undefined;
            const isConcurrentLimit = httpStatus === 429;

            const friendlyMessage = humanizeError(message);

            setErrorInfo({
                message: friendlyMessage,
                canRetry: !isConcurrentLimit,
                variant: isConcurrentLimit ? 'warning' : 'error',
            });
            onError(friendlyMessage);
            setIsLoading(false);
        }
    };

    return {
        isLoading,
        progress,
        errorInfo,
        resetError,
        submitGeneration,
        clearJob,
    };
};