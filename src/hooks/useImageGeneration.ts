// Custom hook for handling image generation logic
// Uses useJobPolling for all polling needs

import { useState, useRef, useCallback, useEffect } from 'react';
import axios from 'axios';
import { FormData, generateImage, type GenerateImageResponse } from '@/lib/api/thumbnailGenerateApi';
import { useJobPolling, JobError } from './useJobPolling';
import { generationRequestError } from '@/lib/humanizeError';
import type { ProjectSubmission } from '@/lib/projectValidation';
import { isImageModelId } from '@/lib/imageModels';

interface UseImageGenerationProps {
    onSuccess: (formData: FormData, originalUrl: string, compressedUrl: string, videoTitle?: string) => void;
    onError: (message: string) => void;
    updateSession: () => Promise<any>;
    showSuccessToast: (message: string) => void;
    onSubmitted?: (images: NonNullable<GenerateImageResponse['uploadedImages']>) => void;
}

export const useImageGeneration = ({
    onSuccess,
    onError,
    updateSession,
    showSuccessToast,
    onSubmitted,
}: UseImageGenerationProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [errorInfo, setErrorInfo] = useState<JobError | null>(null);

    const submittingRef = useRef(false);
    const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const currentAspectRatioRef = useRef<string | undefined>(undefined);
    const currentModelVersionRef = useRef<string | undefined>(undefined);

    const cleanupProgress = useCallback(() => {
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
            progressIntervalRef.current = null;
        }
    }, []);

    useEffect(() => cleanupProgress, [cleanupProgress]);

    const resetError = useCallback(() => {
        setErrorInfo(null);
    }, []);

    // Job polling hook
    const { startPolling, clearJob } = useJobPolling({
        type: "generate",
        onCompleted: async (jobId, image) => {
            submittingRef.current = false;
            cleanupProgress();
            setProgress(100); // Real 100% — job is actually done
            void updateSession().catch(() => console.error("Could not refresh credit balance."));

            if (image) {
                onSuccess(
                    { aspectRatio: currentAspectRatioRef.current, modelVersion: currentModelVersionRef.current } as FormData,
                    image.url,
                    image.compressedUrl || image.url,
                    image.videoTitle
                );
                showSuccessToast(isImageModelId(currentModelVersionRef.current || '') ? 'Image generated successfully!' : 'Thumbnail generated successfully!');
            } else {
                showSuccessToast("Image generated successfully! Check your library.");
            }

            setIsLoading(false);
        },
        onFailed: (jobId, errorMsg, details) => {
            submittingRef.current = false;
            cleanupProgress();
            setIsLoading(false);
            setProgress(0);
            setErrorInfo(details ?? { message: errorMsg, canRetry: false, variant: 'error' });
            void updateSession().catch(() => {});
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

    const submitGeneration = async (data: FormData, project?: ProjectSubmission) => {
        if (submittingRef.current) return;
        submittingRef.current = true;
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
            const res = await generateImage(data, project);
            if (res.jobId) {
                if (res.uploadedImages) {
                    try { onSubmitted?.(res.uploadedImages); }
                    catch { console.error('Could not retain uploaded image references.'); }
                }
                startPolling(res.jobId);
                void updateSession().catch(() => {});
                return;
            }
            throw new Error("No job ID returned from server");
        } catch (error: any) {
            submittingRef.current = false;
            cleanupProgress();
            console.error('Generation Error:', error.response?.data || error.message);

            void updateSession().catch(() => {});
            const httpStatus = axios.isAxiosError(error) ? error.response?.status : undefined;
            const isConcurrentLimit = httpStatus === 429;

            const friendly = generationRequestError(error);
            const friendlyMessage = friendly.message;

            setErrorInfo({
                message: friendlyMessage,
                canRetry: !isConcurrentLimit && friendly.canRetry,
                variant: isConcurrentLimit ? 'warning' : friendly.variant,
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
