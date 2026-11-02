import { NextResponse } from 'next/server';
import { downloadImageUrl, fetchDownloadImage, ImageDownloadError } from '@/lib/safeImageDownload';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const source = downloadImageUrl(searchParams.get('url'));
    const { buffer, contentType, extension } = await fetchDownloadImage(source);
    const base = (searchParams.get('filename') || 'thumbnail')
      .replace(/[\u0000-\u001f\u007f/\\:"*?<>|]/g, '').trim().slice(0, 120)
      .replace(/\.(?:jpe?g|png|webp|gif|avif)$/i, '') || 'thumbnail';
    return new NextResponse(new Uint8Array(buffer), { headers: {
      'Content-Type': contentType,
      'Content-Length': String(buffer.length),
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(`${base}.${extension}`)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    } });
  } catch (error) {
    return NextResponse.json({ success: false, message: error instanceof ImageDownloadError ? error.message : 'Could not download this image.' }, {
      status: error instanceof ImageDownloadError ? error.status : 500,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  }
}
