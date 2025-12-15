// Custom hook for handling image generation logic

import { useState } from 'react';
import axios from 'axios';
import { FormData, generateImage, checkJobStatus, saveImageToDb } from '@/lib/api/thumbnailGenerateApi';

interface UseImageGenerationProps {
    onSuccess: (formData: FormData, originalUrl: string, compressedUrl: string) => void;
    onError: (message: string) => void;
    updateSession: () => Promise<any>;
    saveJob: (jobId: string, aspectRatio?: string) => void;
    clearJob: () => void;
    showSuccessToast: (message: string) => void;
}

export const useImageGeneration = ({
    onSuccess,
    onError,
    updateSession,
    saveJob,
    clearJob,
    showSuccessToast,
}: UseImageGenerationProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [progress, setProgress] = useState(0);

    const getProgressInterval = (modelVersion: string, hasFaceImage: boolean): number => {
        if (modelVersion === "V1") {
            return hasFaceImage ? 1400 : 300;
        } else if (modelVersion === "V2_Fast") {
            return hasFaceImage ? 700 : 300;
        } else if (modelVersion === "V2") {
            return hasFaceImage ? 1000 : 700;
        } else if (modelVersion === "V3") {
            return hasFaceImage ? 800 : 700;
        }
        return 700;
    };

    const startProgressAnimation = (intervalMs: number) => {
        const interval = setInterval(() => {
            setProgress((prev) => {
                const newProgress = prev + 1;
                if (newProgress >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return newProgress;
            });
        }, intervalMs);
        return interval;
    };

    const pollJobStatus = async (jobId: string, progressInterval: NodeJS.Timeout, aspectRatio?: string) => {
        const pollInterval = setInterval(async () => {
            try {
                const statusRes = await checkJobStatus(jobId);

                if (statusRes.status === "completed") {
                    clearInterval(pollInterval);
                    clearInterval(progressInterval);

                    await updateSession();

                    if (statusRes.image) {
                        // Note: formData is not available here, but onSuccess still expects it
                        // We'll need to update onSuccess signature or fetch data from API
                        onSuccess(
                            { aspectRatio } as FormData, // Pass restored aspectRatio
                            statusRes.image.url,
                            statusRes.image.compressedUrl || statusRes.image.url
                        );
                        // showSuccessToast("Image generated successfully!");
                    } else {
                        showSuccessToast("Image generated successfully! Check your library.");
                    }

                    setIsLoading(false);
                    setProgress(100);
                    clearJob();
                } else if (statusRes.status === "failed") {
                    clearInterval(pollInterval);
                    clearInterval(progressInterval);
                    setIsLoading(false);
                    clearJob();
                    throw new Error("Image generation failed");
                }
            } catch (pollError) {
                clearInterval(pollInterval);
                clearInterval(progressInterval);
                setIsLoading(false);
                clearJob();
                console.error("Polling error:", pollError);
                throw pollError;
            }
        }, 2000);
    };

    const resumeJobPolling = (jobId: string, aspectRatio?: string) => {
        setIsLoading(true);
        setProgress(47); // Show mid-progress

        const progressInterval = setInterval(() => {
            setProgress((prev) => {
                const newProgress = prev + 1;
                if (newProgress >= 100) {
                    clearInterval(progressInterval);
                    return 100;
                }
                return newProgress;
            });
        }, 1000);

        pollJobStatus(jobId, progressInterval, aspectRatio);
    };

    const submitGeneration = async (data: FormData) => {
        setProgress(0);
        setIsLoading(true);

        const hasFaceImage = !!(data.faceImages && data.faceImages.length > 0);
        const intervalMs = getProgressInterval(data.modelVersion, hasFaceImage);
        const progressInterval = startProgressAnimation(intervalMs);

        try {
            const res = await generateImage(data);
            if (res.jobId) {
                saveJob(res.jobId, data.aspectRatio);
                pollJobStatus(res.jobId, progressInterval, data.aspectRatio);
                return; // Exit early for async flow
            }
            if (!res.res) {
                throw new Error("No image data returned");
            }

            const saveResponse = await saveImageToDb(
                res.res,
                data,
                res.category || '',
                "thumbnail-generate"
            );

            if (!saveResponse.success) {
                throw new Error("Failed to save image to database");
            }

            await updateSession();

            const { originalImageUrl, compressedImageUrl } = res.res;
            onSuccess(data, originalImageUrl, compressedImageUrl);

            clearInterval(progressInterval);
            await new Promise((resolve) => setTimeout(resolve, 400));
            setProgress(100);
            setIsLoading(false);
        } catch (error: any) {
            clearInterval(progressInterval);
            console.error('Generation Error:', error.response?.data || error.message);

            const message = axios.isAxiosError(error)
                ? error.response?.data?.error || error.response?.data?.message || error.message
                : 'Internal server error. Please try again.';

            onError(message);
            setIsLoading(false);
        }
    };

    return {
        isLoading,
        progress,
        submitGeneration,
        resumeJobPolling,
    };
};
