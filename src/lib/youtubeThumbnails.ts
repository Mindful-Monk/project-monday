export interface ThumbnailSize {
    key: string;
    label: string;
    width: number;
    height: number;
    suffix: string;
    description: string;
}

export const THUMBNAIL_SIZES: ThumbnailSize[] = [
    { key: 'maxres', label: 'Maximum resolution', width: 1280, height: 720, suffix: 'maxresdefault', description: 'The largest source image, when available' },
    { key: 'sd', label: 'Standard', width: 640, height: 480, suffix: 'sddefault', description: 'A larger preview for reference' },
    { key: 'hq', label: 'High quality', width: 480, height: 360, suffix: 'hqdefault', description: 'A compact image with useful detail' },
    { key: 'mq', label: 'Medium', width: 320, height: 180, suffix: 'mqdefault', description: 'A lightweight landscape preview' },
    { key: 'default', label: 'Small', width: 120, height: 90, suffix: 'default', description: 'The smallest preview image' },
];
