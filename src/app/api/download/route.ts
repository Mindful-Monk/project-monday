import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const url = searchParams.get('url');
        const filename = searchParams.get('filename') || 'image';

        if (!url) {
            return NextResponse.json({ success: false, message: 'URL is required' }, { status: 400 });
        }

        // Fetch the image from S3 / external host
        const response = await fetch(url);
        if (!response.ok) {
            return NextResponse.json({ success: false, message: 'Failed to fetch image from source' }, { status: response.status });
        }

        const blob = await response.blob();
        
        // Clean filename to prevent header injection or encoding issues
        const safeFilename = encodeURIComponent(filename.replace(/["\\]/g, ''));

        const headers = new Headers();
        // Use attachment to force browser download, and specify filename
        headers.set('Content-Disposition', `attachment; filename*=UTF-8''${safeFilename}`);
        headers.set('Content-Type', response.headers.get('Content-Type') || 'image/png');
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
