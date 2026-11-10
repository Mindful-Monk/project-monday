// API functions for thumbnail generation

import axios from 'axios';
import { z } from 'zod';
import type { ProjectSubmission } from '@/lib/projectValidation';
import { IMAGE_QUALITIES, IMAGE_RESOLUTIONS, isImageModelId } from '@/lib/imageModels';
import { creditAmountSchema } from '@/lib/creditValidation';

// Form schema type (should match the one in the component)
export const formSchema = z.object({
    videoTitle: z.string().min(1, "This field is required.").max(5000, "Content is too long."),
    inputMode: z.enum(['videoTitle', 'prompt', 'script', 'videoLink']).optional(),
    includeText: z.string().optional(),
    textOnThumbnail: z.string().max(70, "Text must not be more than 70 characters.").optional(),
    includePerson: z.string().optional(),
    faceImages: z.array(z.string()).max(7, "You can upload up to 7 images").optional(),
    referenceImages: z.array(z.string()).max(5, "You can upload up to 5 reference images").optional(),
    referenceSimilarity: z.number().min(1).max(5).optional(),
    style: z.string(),
    styleName: z.string().optional(),
    styleImages: z.array(z.string()).max(3, "Maximum 3 style example images").optional(),
    styleDescription: z.string().max(400).optional(),
    aspectRatio: z.string(),
    customInstructions: z.string().max(1000, "Custom instructions must not be more than 1000 characters.").optional(),
    modelVersion: z.string(),
    imageCredits: creditAmountSchema.optional(),
    quality: z.enum(IMAGE_QUALITIES).optional(),
    resolution: z.enum(IMAGE_RESOLUTIONS).optional(),
});

export type FormData = z.infer<typeof formSchema>;

export interface GenerateImageResponse {
    jobId?: string;
    uploadedImages?: Pick<FormData, 'faceImages' | 'styleImages' | 'referenceImages'>;
    res?: {
        originalImageUrl: string;
        compressedImageUrl: string;
    };
    category?: string;
}

export interface JobStatusResponse {
    success: boolean;
    status: 'queued' | 'processing' | 'completed' | 'failed';
    type?: string;
    image?: {
        url: string;
        compressedUrl?: string;
        category?: string[];
        videoTitle?: string;
    };
    error?: string;
    createdAt?: string;
}

/**
 * Generate image based on model version
 */
export const generateImage = async (data: FormData, project?: ProjectSubmission): Promise<GenerateImageResponse> => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    if (isImageModelId(data.modelVersion)) {
        const response = await axios.post(`${apiUrl}/api/image`, {
            prompt: data.videoTitle, model: data.modelVersion, aspectRatio: data.aspectRatio, quality: data.quality, resolution: data.resolution, expectedCredits: data.imageCredits,
            instructions: data.customInstructions, referenceImages: data.referenceImages,
            ...(project ? { project } : {}),
        });
        return response.data;
    }
    const res = await axios.post(`${apiUrl}/api/generateThumbnail`, { data, ...(project ? { project } : {}) });
    return res.data;
};

/**
 * Check job status via the new /api/jobs endpoint
 */
export const checkJobStatus = async (jobId: string): Promise<JobStatusResponse> => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    const res = await axios.get(`${apiUrl}/api/jobs/${jobId}`);
    return res.data;
};
