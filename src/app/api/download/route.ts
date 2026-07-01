import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const url = searchParams.get('url');
        const filename = searchParams.get('filename') || 'thumbnail';

        if (!url) {
            return NextResponse.json({ success: false, message: 'URL is required' }, { status: 400 });
        }

        // Fetch the image from S3 / external host
        const response = await fetch(url);
        if (!response.ok) {
            return NextResponse.json({ success: false, message: 'Failed to fetch image from source' }, { status: response.status });
        }

        const blob = await response.blob();

        // Detect extension from URL path, then Content-Type fallback
        const contentType = response.headers.get('Content-Type') || 'image/jpeg';
        const extFromUrl = new URL(url).pathname.match(/\.(jpg|jpeg|png|webp|gif|avif)$/i)?.[1];
        const extFromType: Record<string, string> = {
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'image/webp': 'webp',
            'image/gif': 'gif',
            'image/avif': 'avif',
        };
        const ext = extFromUrl || extFromType[contentType.split(';')[0].trim()] || 'jpg';

        // Clean filename and append extension
        const safeBase = filename.replace(/[/\\:"*?<>|]/g, '').trim() || 'thumbnail';
        const safeFilename = encodeURIComponent(`${safeBase}.${ext}`);

        const headers = new Headers();
        headers.set('Content-Disposition', `attachment; filename*=UTF-8''${safeFilename}`);
        headers.set('Content-Type', contentType);
        headers.set('Cache-Control', 'public, max-age=31536000');

        return new NextResponse(blob, {
            status: 200,
            headers,
        });
    } catch (error: any) {
        console.error('Download proxy error:', error);
        return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
    }
}
