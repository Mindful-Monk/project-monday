import { RequestBodyError } from './requestBody';

/** Reject cross-site browser mutations; retain authenticated non-browser clients. */
export function assertRequestOrigin(request: Request) {
    const origin = request.headers.get('origin');
    if (request.headers.get('sec-fetch-site') === 'cross-site') throw new RequestBodyError('Forbidden', 403);
    if (!origin) return;
    const allowed = new Set([new URL(request.url).origin]);
    for (const value of [process.env.NEXT_PUBLIC_API_URL, process.env.NEXTAUTH_URL]) {
        if (value) {
            try { allowed.add(new URL(value).origin); } catch { /* Invalid configuration never adds an origin. */ }
        }
    }
    if (!allowed.has(origin)) throw new RequestBodyError('Forbidden', 403);
}
