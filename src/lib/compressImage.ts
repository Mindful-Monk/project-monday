import sharp from "sharp";

interface CompressionResult {
    buffer: Buffer;
    info: sharp.OutputInfo;
}

const TARGET_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const MIN_QUALITY = 40;
const INITIAL_QUALITY = 80;
const REDUCED_QUALITY = 60;
const MAX_DIMENSION_LARGE = 2048;
const MAX_DIMENSION_MEDIUM = 1024;

/**
 * Compresses an image buffer to be under the target size (default 2MB).
 * It attempts to maintain the original format if possible, but falls back to aggressive resizing and quality reduction if necessary.
 */
export async function compressImageToTarget(
    buffer: Buffer,
    targetSizeBytes: number = TARGET_SIZE_BYTES
): Promise<Buffer> {
    // If already smaller, return original
    if (buffer.length <= targetSizeBytes) {
        return buffer;
    }

    const metadata = await sharp(buffer).metadata();
    const format = metadata.format || "jpeg"; // Default to jpeg if unknown, though sharp usually detects it

    // Helper to process image with specific settings
    const process = async (width?: number, quality?: number): Promise<Buffer> => {
        let pipeline = sharp(buffer);

        if (width) {
            pipeline = pipeline.resize(width, null, {
                fit: "inside",
                withoutEnlargement: true,
            });
        }

        // Apply quality settings based on format
        switch (format) {
            case "jpeg":
            case "jpg":
                pipeline = pipeline.jpeg({ quality });
                break;
            case "png":
                // PNG doesn't support 'quality' in the same way, we use compressionLevel or adaptiveFiltering
                // For size reduction, converting PNG to JPEG/WebP is best, but if we must keep format:
                pipeline = pipeline.png({ quality, compressionLevel: 9 });
                break;
            case "webp":
                pipeline = pipeline.webp({ quality });
                break;
            case "gif":
                // GIF compression is limited
                break;
            default:
                // formatting not fully supported for custom quality, try generic fallback
                break;
        }

        return pipeline.toBuffer();
    };

    // Strategy 1: Resize to max 2048px and quality 80
    let processed = await process(MAX_DIMENSION_LARGE, INITIAL_QUALITY);
    if (processed.length <= targetSizeBytes) return processed;

    // Strategy 2: Reduce quality to 60 (keep 2048px)
    processed = await process(MAX_DIMENSION_LARGE, REDUCED_QUALITY);
    if (processed.length <= targetSizeBytes) return processed;

    // Strategy 3: Reduce quality to 40 (keep 2048px)
    processed = await process(MAX_DIMENSION_LARGE, MIN_QUALITY);
    if (processed.length <= targetSizeBytes) return processed;

    // Strategy 4: Resize to max 1024px and quality 80
    processed = await process(MAX_DIMENSION_MEDIUM, INITIAL_QUALITY);
    if (processed.length <= targetSizeBytes) return processed;

    // Strategy 5: Resize to max 1024px and quality 60
    processed = await process(MAX_DIMENSION_MEDIUM, REDUCED_QUALITY);

    // Return result even if it's slightly over, we've done our best without destroying the image
    return processed;
}
