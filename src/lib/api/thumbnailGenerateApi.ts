// API functions for thumbnail generation

import axios from 'axios';
import { z } from 'zod';

// Form schema type (should match the one in the component)
export const formSchema = z.object({
    videoTitle: z.string().min(3, "Video title must be at least 3 characters.").max(170, "Video title must not be more than 170 characters."),
    includeText: z.string().optional(),
    textOnThumbnail: z.string().max(70, "Text must not be more than 70 characters.").optional(),
    includePerson: z.string().optional(),
    faceImages: z.array(z.string()).max(7, "You can upload up to 7 images").optional(),
    style: z.string(),
    aspectRatio: z.string(),
    customInstructions: z.string().max(1000, "Video title must not be more than 170 characters.").optional(),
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
    status: 'processing' | 'completed' | 'failed';
    image?: {
        url: string;
        compressedUrl?: string;
    };
}

export interface SaveImageResponse {
    success: boolean;
}

/**
 * Generate image based on model version
 */
export const generateImage = async (data: FormData): Promise<GenerateImageResponse> => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    // if (data.modelVersion === "V2_Fast") {
    //     const res = await axios.post(`${apiUrl}/api/generateImageV2_Fast`, { data });
    //     return res.data;
    // } else if (data.modelVersion === "V2") {
    //     const res = await axios.post(`${apiUrl}/api/generateImageV2`, { data });
    //     return res.data;
    if (data.modelVersion === "V1") {
        const res = await axios.post(`${apiUrl}/api/generateThumbnailV1`, { data });
        return res.data;
    }
    else {
        const res = await axios.post(`${apiUrl}/api/generateThumbnail`, { data });
        return res.data;
    }

    // throw new Error('Invalid model version');
};

/**
 * Check job status for async image generation
 */
export const checkJobStatus = async (jobId: string): Promise<JobStatusResponse> => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const res = await axios.get(`${apiUrl}/api/imageStatus/${jobId}`);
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
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const res = await axios.post(`${apiUrl}/api/saveImgToDB`, {
        uploadedImgUrl,
        imageData,
        category,
        type
    });
    return res.data;
};
