import sharp from 'sharp';
import { ProjectError } from './projectService';

/** Validate encoded bytes and decoded dimensions before storage or provider calls. */
export async function validateInlineImage(image: string, { maxBytes = 10 * 1024 * 1024, allowGif = false } = {}) {
    const formats = allowGif ? ['jpeg', 'png', 'webp', 'gif'] : ['jpeg', 'png', 'webp'];
    const types = allowGif ? 'JPG, PNG, WebP or GIF' : 'JPG, PNG or WebP';
    const limit = `Each image must be ${Math.round(maxBytes / 1024 / 1024)} MB or smaller.`;
    if (image.length > Math.ceil(maxBytes / 3) * 4 + 128) throw new ProjectError(limit, 413);
    const match = image.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/);
    const format = match?.[1] === 'jpg' ? 'jpeg' : match?.[1];
    if (!match || !format || !formats.includes(format)) throw new ProjectError(`Upload a ${types} image.`, 400);
    const buffer = Buffer.from(match[2], 'base64');
    if (!buffer.length || buffer.length > maxBytes) throw new ProjectError(limit, 413);
    try {
        const metadata = await sharp(buffer, { limitInputPixels: 40_000_000 }).metadata();
        if (metadata.format !== format || !metadata.width || !metadata.height) throw new Error('Unsupported image');
    } catch { throw new ProjectError(`This image is invalid or too large to process. Use ${types}.`, 400); }
    return { buffer, mediaType: `image/${format}` as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' };
}
