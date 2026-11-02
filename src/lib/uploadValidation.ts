import { z } from 'zod';
export const uploadIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
export const personaSchema = z.object({
    name: z.string().trim().min(1, 'Give this persona a name.').max(60),
    uploadIds: z.array(uploadIdSchema).min(1, 'Choose at least one face photo.').max(3, 'Choose up to three face photos.').refine(ids => new Set(ids).size === ids.length, 'Choose different photos.'),
});
export const UPLOAD_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const UPLOAD_MAX_BYTES = 10 * 1024 * 1024;
export const FACE_LIMITS: Record<string, number> = { Free: 1, Basic: 1, Plus: 3, Pro: 5 };
export const REFERENCE_LIMITS: Record<string, number> = { Free: 0, Basic: 0, Plus: 1, Pro: 3 };
export function trustedUploadUrl(value: unknown) {
    if (typeof value !== 'string') return false;
    try { const url = new URL(value); return url.protocol === 'https:' && url.hostname === process.env.CLOUDFRONT_DOMAIN && !url.username && !url.password && !url.port && !url.search && !url.hash; }
    catch { return false; }
}
