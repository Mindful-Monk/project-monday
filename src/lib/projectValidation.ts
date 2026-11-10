import { z } from 'zod';
import { formSchema, type FormData } from '@/lib/api/thumbnailGenerateApi';
import { editDocumentSchema } from './editDocumentValidation';
import { isImageModelId } from './imageModels';

export const projectIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
export const entryIdSchema = z.string().uuid();
// These are references only. Saving a draft never fetches an arbitrary remote URL.
const imageUrl = z.string().max(2048).url().refine(value => {
    try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; }
    catch { return false; }
}, 'Save an uploaded image URL.');
export const savedGenerationSchema = formSchema.extend({
    videoTitle: z.string().max(5000), style: z.string().max(200), styleName: z.string().max(200).optional(),
    includeText: z.string().max(30).optional(), includePerson: z.string().max(30).optional(),
    modelVersion: z.string().max(200).refine(value => ['V3', 'V4', 'V4_mini'].includes(value) || isImageModelId(value)),
    aspectRatio: z.enum(['16:9', '9:16', '1:1', '3:2', '2:3', '4:3', '3:4', '21:9', 'auto']),
    faceImages: z.array(imageUrl).max(7).optional(), referenceImages: z.array(imageUrl).max(5).optional(),
    styleImages: z.array(imageUrl).max(3).optional(),
});
export const projectDraftSchema = z.object({
    mode: z.enum(['generate', 'edit']),
    generate: savedGenerationSchema,
    edit: z.object({ prompt: z.string().max(1300), aspectRatio: savedGenerationSchema.shape.aspectRatio, images: z.array(imageUrl).max(7), markup: editDocumentSchema.optional() }),
});
export const projectSubmissionSchema = z.object({
    projectId: projectIdSchema, entryId: entryIdSchema, parentId: entryIdSchema.optional(),
    generationDraft: savedGenerationSchema.optional(),
});
export type ProjectDraft = z.infer<typeof projectDraftSchema>;
export interface ProjectSubmission { projectId: string; entryId: string; parentId?: string; generationDraft?: FormData; }
