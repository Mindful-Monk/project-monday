/** Server-side allowlist and bounded fetching for the public image download proxy. */
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const TIMEOUT_MS = 15_000;
const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif',
};

export class ImageDownloadError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export function downloadImageUrl(value: string | null): URL {
  if (!value || value.length > 4096) throw new ImageDownloadError('A valid image URL is required.', 400);
  let url: URL;
  try { url = new URL(value); } catch { throw new ImageDownloadError('Invalid image URL.', 400); }
  const hosts = new Set(['img.youtube.com', 'i.ytimg.com']);
  const cdn = process.env.CLOUDFRONT_DOMAIN?.trim().toLowerCase();
  // This is a configured CDN hostname, never a host provided by the request.
  if (cdn && /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(cdn) && !/\.(?:local|localhost|internal)$/.test(cdn) && !/^[\d.]+$/.test(cdn)) hosts.add(cdn);
  if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash || !hosts.has(url.hostname)) {
    throw new ImageDownloadError('This image source is not supported.', 400);
  }
  return url;
}

export async function fetchDownloadImage(url: URL) {
  url = downloadImageUrl(url.toString());
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal, redirect: 'manual', cache: 'no-store' });
    if (!response.ok) {
      await response.body?.cancel();
      throw new ImageDownloadError('Could not download the image from this source.', 502);
    }
    const contentType = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() || '';
    const extension = IMAGE_TYPES[contentType];
    if (!extension) {
      await response.body?.cancel();
      throw new ImageDownloadError('The source did not return a supported image.', 415);
    }
    if (Number(response.headers.get('content-length')) > MAX_IMAGE_BYTES) {
      await response.body?.cancel();
      throw new ImageDownloadError('This image exceeds the 20 MB download limit.', 413);
    }
    if (!response.body) throw new ImageDownloadError('The image response was empty.', 502);
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let bytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > MAX_IMAGE_BYTES) {
          await reader.cancel();
          throw new ImageDownloadError('This image exceeds the 20 MB download limit.', 413);
        }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
    if (!bytes) throw new ImageDownloadError('The image response was empty.', 502);
    return { buffer: Buffer.concat(chunks, bytes), contentType, extension };
  } catch (error) {
    if (error instanceof ImageDownloadError) throw error;
    if (controller.signal.aborted) throw new ImageDownloadError('The image source took too long to respond. Please try again.', 504);
    throw new ImageDownloadError('Could not download this image. Please try again.', 502);
  } finally { clearTimeout(timer); }
}
