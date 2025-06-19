import { z } from 'zod';

export const generateImageSchema = z.object({
        videoTitle: z.string().min(3, "Video title must be at least 3 characters.").max(170, "Video title must not be more than 170 characters."),
        includeText: z.string().optional(),
        textOnThumbnail: z.string().max(70, "Text must not be more than 70 characters.").optional(),
        includePerson: z.string().optional(),
        faceImage: z.string().nullable().optional(),
        style: z.string(),
        aspectRatio: z.string(),
        customInstructions: z.string().optional(),
        modelVersion: z.string(),
        cost: z.number()
    })

export type GenerateImageData = z.infer<typeof generateImageSchema>;