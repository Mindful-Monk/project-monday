export function getImageAspectRatio(value?: string): number {
    const [width, height] = (value || '').split(':').map(Number);
    const ratio = width / height;
    return Number.isFinite(ratio) && ratio > 0 && width > 0 && height > 0 ? ratio : 16 / 9;
}

/** Bound every image by height as well as its container width, without changing its shape. */
export function getImagePreviewStyle(aspectRatio: string) {
    const ratio = getImageAspectRatio(aspectRatio);
    const maxWidth = Math.min(ratio <= 1 ? 480 : Infinity, 600 * ratio);
    return { aspectRatio: ratio, maxWidth: `min(${maxWidth}px, calc(70dvh * ${ratio}))` };
}
