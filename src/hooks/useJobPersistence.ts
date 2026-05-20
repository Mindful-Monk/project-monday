// Custom hook for persisting and resuming image generation jobs

import { useEffect } from 'react';
import axios from 'axios';
import { FormData } from '@/lib/api/thumbnailGenerateApi';

interface SavedJob {
    jobId: string;
    timestamp: number;
    aspectRatio?: string;
}

interface UseJobPersistenceProps {
    status: string;
    onJobResumed: (jobId: string, aspectRatio?: string) => void;
    onJobCompleted: (imageUrl: string, compressedUrl: string) => void;
    onJobFailed: (errorMessage?: string) => void;
    updateSession: () => Promise<any>;
    showSuccessToast: (message: string) => void;
}

const JOB_TIMEOUT = 3 * 60 * 1000; // 3 minutes
const STORAGE_KEY = 'ongoingImageGeneration';

export const useJobPersistence = ({
    status,
    onJobResumed,
    onJobCompleted,
    onJobFailed,
    updateSession,
    showSuccessToast,
}: UseJobPersistenceProps) => {

    useEffect(() => {
        const checkOngoingJob = async () => {
            const savedJob = localStorage.getItem(STORAGE_KEY);
            if (!savedJob) return;

            try {
                const { jobId, timestamp, aspectRatio }: SavedJob = JSON.parse(savedJob);

                // Check if job is older than timeout
                const jobAge = Date.now() - timestamp;
                if (jobAge > JOB_TIMEOUT) {
                    localStorage.removeItem(STORAGE_KEY);
                    return;
                }

                // Check job status
                const statusRes = await axios.get(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/imageStatus/${jobId}`
                );

                if (statusRes.data.status === "completed") {
                    // Job completed while user was away
                    if (statusRes.data.image) {
                        onJobCompleted(
                            statusRes.data.image.url,
                            statusRes.data.image.compressedUrl || statusRes.data.image.url
                        );
                        showSuccessToast("Your image generation completed!");
                    }
                    localStorage.removeItem(STORAGE_KEY);
                    await updateSession();
                } else if (statusRes.data.status === "failed") {
                    // Job failed while user was away
                    localStorage.removeItem(STORAGE_KEY);
                    onJobFailed(statusRes.data.error || statusRes.data.message || "Image generation failed.");
                } else if (statusRes.data.status === "processing") {
                    // Job still processing - resume polling
                    onJobResumed(jobId, aspectRatio);
                }
            } catch (error) {
                console.error("Error checking ongoing job:", error);
                localStorage.removeItem(STORAGE_KEY);
            }
        };

        if (status === "authenticated") {
            checkOngoingJob();
        }
    }, [status]);

    const saveJob = (jobId: string, aspectRatio?: string) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            jobId,
            timestamp: Date.now(),
            aspectRatio
        }));
    };

    const clearJob = () => {
        localStorage.removeItem(STORAGE_KEY);
    };

    return { saveJob, clearJob };
};
