import { NextRequest } from 'next/server';
import sharp from 'sharp';
import { ownedProject, ProjectError } from '@/lib/projectService';
import { projectUser, projectJson, projectRouteError, readProjectBody } from '@/lib/projectRoute';
import convertBufferToPublicUrl from '@/lib/convertBufferToPublicUrl';
import { saveUpload } from '@/lib/uploadService';

export async function POST(request: NextRequest, context: { params: Promise<{ projectId: string }> }) {
    try {
        const userId = await projectUser(request, true);
        const { projectId } = await context.params;
        await ownedProject(userId, projectId);
        const body = await readProjectBody(request, 11 * 1024 * 1024);
        const file = (await new Response(body, { headers: { 'Content-Type': request.headers.get('content-type') || '' } }).formData()).get('image');
        if (!(file instanceof File) || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024 || !file.size) throw new ProjectError('Choose a JPG, PNG or WebP image up to 10 MB.');
        // Annotated AI guides are derived files, rather than a user's reusable uploads.
        if (file.name !== 'edit-guide.png') return projectJson({ url: (await saveUpload(userId, file)).url }, 201);
        const buffer = Buffer.from(await file.arrayBuffer());
        let clean: Buffer;
        try {
            const metadata = await sharp(buffer, { limitInputPixels: 40_000_000 }).metadata();
            if (!['png', 'jpeg', 'webp'].includes(metadata.format || '')) throw new Error('Unsupported format');
            // Re-encode to strip metadata and reject malformed input before storing.
            clean = await sharp(buffer, { limitInputPixels: 40_000_000 }).rotate().toFormat(metadata.format as 'png' | 'jpeg' | 'webp', { quality: 95 }).toBuffer();
        } catch { throw new ProjectError('This image could not be read. Choose a valid JPG, PNG or WebP image.'); }
        if (clean.byteLength > 20 * 1024 * 1024) throw new ProjectError('Use a smaller image. This image is too large after processing.', 413);
        return projectJson({ url: await convertBufferToPublicUrl({ bufferImg: clean }) }, 201);
    } catch (error) { return projectRouteError(error); }
}
