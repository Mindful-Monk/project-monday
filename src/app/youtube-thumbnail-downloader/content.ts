/** Shared by the visible FAQ and its structured data. */
export const thumbnailDownloaderFaqs = [
    {
        q: 'How do I download a YouTube thumbnail?',
        a: 'Select Open thumbnail downloader to enter the NeamX workspace. Sign in, paste the video link, and select Get Thumbnails. Check the preview, then select Download next to your preferred size.',
    },
    {
        q: 'What thumbnail sizes can I download?',
        a: 'The downloader supports five common sizes: maximum resolution, standard, high quality, medium, and small. Typical dimensions range from 120×90 to 1280×720. Availability and actual dimensions depend on the video.',
    },
    {
        q: 'Is the thumbnail downloader free?',
        a: 'Yes. Downloading thumbnails does not use app credits. Sign in to your NeamX account to access the downloader in your workspace.',
    },
    {
        q: 'Does it work with YouTube Shorts?',
        a: 'Yes. You can paste Shorts links, regular video links, youtu.be links, live-video links, and embedded-video URLs. Available images and their dimensions vary by video.',
    },
    {
        q: 'Why is the maximum-resolution option unavailable?',
        a: 'Not every video provides every thumbnail size. If the maximum-resolution image is unavailable, try the standard or high-quality option instead.',
    },
    {
        q: 'Does the tool crop images or add a watermark?',
        a: 'No. The preview fits the whole image, and the download keeps the source image. The tool does not crop, upscale, or add a watermark.',
    },
    {
        q: 'Why can’t I find a thumbnail?',
        a: 'Check that the link opens a video on YouTube. Removed, private, or unavailable videos may not provide an accessible thumbnail. A network problem can also prevent loading; try the link again or use another video.',
    },
    {
        q: 'Can I create a thumbnail of my own?',
        a: 'Yes. NeamX also includes an AI Thumbnail Maker. Start with your video idea, add your own references, and create a new thumbnail for your channel.',
    },
] as const;
