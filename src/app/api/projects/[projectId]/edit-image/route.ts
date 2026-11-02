import { NextRequest, NextResponse } from 'next/server';
import { projectEditSource, ProjectError } from '@/lib/projectService';
import { projectUser, projectRouteError } from '@/lib/projectRoute';
import sharp from 'sharp';

/** Same-origin pixels for markup exports. Never accept an arbitrary proxy URL. */
export async function GET(request: NextRequest, context: { params: Promise<{ projectId: string }> }) {
    try {
        const userId = await projectUser(request);
        const source = await projectEditSource(userId, (await context.params).projectId, request.nextUrl.searchParams.get('source'));
        const url = new URL(source);
        if (url.protocol !== 'https:' || url.hostname !== process.env.CLOUDFRONT_DOMAIN || url.port || url.username || url.password) throw new ProjectError('Unsupported image source.', 400);
        const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
        const type = response.headers.get('content-type')?.split(';')[0].trim();
        if (!response.ok || !type || !['image/png', 'image/jpeg', 'image/webp'].includes(type)) throw new ProjectError('Could not read this image.', 400);
        const limit = 10 * 1024 * 1024;
        if (Number(response.headers.get('content-length')) > limit) throw new ProjectError('Image is too large.', 413);
        const reader = response.body?.getReader(); if (!reader) throw new ProjectError('Image is empty.', 400);
        const chunks: Uint8Array[] = []; let size = 0;
        try { while (true) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > limit) { await reader.cancel(); throw new ProjectError('Image is too large.', 413); } chunks.push(value); } }
        finally { reader.releaseLock(); }
        const body = new Uint8Array(size); let offset = 0; chunks.forEach(chunk => { body.set(chunk, offset); offset += chunk.byteLength; });
        // Export pixels are bounded before they reach the browser's bitmap decoder.
        const preview = await sharp(body, { limitInputPixels: 40_000_000 }).resize({ width: 1536, height: 1536, fit: 'inside', withoutEnlargement: true }).png().toBuffer();
        return new NextResponse(new Uint8Array(preview), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
    } catch (error) { return projectRouteError(error); }
}
