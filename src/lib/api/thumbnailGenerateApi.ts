// API functions for thumbnail generation

import axios from 'axios';
import { z } from 'zod';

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
});

export type FormData = z.infer<typeof formSchema>;

export interface GenerateImageResponse {
    jobId?: string;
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
    };
    error?: string;
    createdAt?: string;
}

export interface SaveImageResponse {
    success: boolean;
}

/**
 * Generate image based on model version
 */
export const generateImage = async (data: FormData): Promise<GenerateImageResponse> => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    const res = await axios.post(`${apiUrl}/api/generateThumbnail`, { data });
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

/**
 * Save generated image to database
 */
export const saveImageToDb = async (
    uploadedImgUrl: { originalImageUrl: string; compressedImageUrl: string },
    imageData: FormData,
    category: string,
    type: string
): Promise<SaveImageResponse> => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    const res = await axios.post(`${apiUrl}/api/saveImgToDB`, {
        uploadedImgUrl,
        imageData,
        category,
        type
    });
    return res.data;
};