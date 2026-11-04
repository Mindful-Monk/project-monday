const VIDEO_ID = /^[a-zA-Z0-9_-]{11}$/;

/** Shared by the downloader and metadata API; never accept a lookalike hostname. */
export function extractVideoId(value: string): string | null {
    try {
        const url = new URL(value.trim());
        if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null;
        const host = url.hostname;
        let id: string | null = null;
        if (host === 'youtu.be' || host === 'www.youtu.be') {
            id = url.pathname.split('/')[1];
        } else if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtube-nocookie.com' || host.endsWith('.youtube-nocookie.com')) {
            if (url.pathname === '/watch') id = url.searchParams.get('v');
            else id = url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)\/?$/)?.[1] ?? null;
        }
        return id && VIDEO_ID.test(id) ? id : null;
    } catch {
        return null;
    }
}
