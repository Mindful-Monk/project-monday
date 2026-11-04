import { z } from 'zod';
import { readJsonBody } from './requestBody';
import { ProjectError } from './projectService';
import { ownedUploadUrls } from './uploadService';
import { validateInlineImage } from './inlineImage';
import { STYLE_IMAGE_MAX_BYTES, STYLE_MIN_IMAGES, STYLE_MAX_IMAGES } from './stylePolicy';

const images = z.array(z.string().min(1).max(Math.ceil(STYLE_IMAGE_MAX_BYTES / 3) * 4 + 128));
const creationSchema = z.object({
    name: z.string().trim().min(1, 'Style name is required').max(80),
    description: z.string().trim().min(1, 'Style description is required').max(3000),
    images: images.min(STYLE_MIN_IMAGES).max(STYLE_MAX_IMAGES),
    isPublic: z.boolean().default(false),
    tags: z.array(z.string().trim().min(1).max(80)).max(6).default([]),
    category: z.string().max(100).default('other'),
});
const analysisSchema = z.object({ images: images.min(1).max(3) });

async function readStyleBody(request: Request, maxImages: number) {
    const body = await readJsonBody(request, maxImages * (Math.ceil(STYLE_IMAGE_MAX_BYTES / 3) * 4 + 128) + 16_384);
    // Check collection length before schema traversal, including on older Zod versions.
    const value = body && typeof body === 'object' && 'images' in body ? body.images : null;
    if (!Array.isArray(value) || value.length < (maxImages === 3 ? 1 : STYLE_MIN_IMAGES) || value.length > maxImages) {
        throw new ProjectError(maxImages === 3 ? 'Send 1 to 3 images for analysis' : 'Upload between 3 and 6 images');
    }
    return body;
}

export async function readStyleCreation(request: Request) {
    const result = creationSchema.safeParse(await readStyleBody(request, STYLE_MAX_IMAGES));
    if (!result.success) throw new ProjectError(result.error.issues[0]?.message || 'Invalid style settings.');
    return result.data;
}
export async function readStyleAnalysis(request: Request) {
    const result = analysisSchema.safeParse(await readStyleBody(request, 3));
    if (!result.success) throw new ProjectError('Send 1 to 3 valid images for analysis.');
    return result.data;
}
export async function validateStyleImages(userId: string, images: string[]) {
    const saved = images.filter(image => image.startsWith('https://'));
    await ownedUploadUrls(userId, saved, STYLE_IMAGE_MAX_BYTES);
    for (const image of images) {
        if (!saved.includes(image)) await validateInlineImage(image, { maxBytes: STYLE_IMAGE_MAX_BYTES, allowGif: true });
    }
    return saved;
}
