"use server";
import { S3Client, PutObjectCommand, HeadBucketCommand } from "@aws-sdk/client-s3";
import { randomBytes } from "crypto";
import sharp from "sharp";
import { compressImageToTarget } from "./compressImage";
import { performance } from "perf_hooks";

// Configuration constants
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MIN_FILE_SIZE = 1024; // 1KB
const ALLOWED_FORMATS = ['jpeg', 'jpg', 'png', 'webp', 'gif'] as const;
const WEBP_QUALITY = parseInt('70');
const MAX_DIMENSION = 8192; // Max width/height
const CACHE_CONTROL = 'max-age=31536000, immutable'; // 1 year with immutable

// Types
interface UploadParams {
  generatedImg: Buffer;
  userId?: string; // For rate limiting and logging
  maxFileSize?: number;
}

interface UploadResult {
  originalImageUrl: string;
  compressedImageUrl: string;
  // fileSize: number;
  // originalFormat: string;
  // uploadTime: number;
}

interface UploadError extends Error {
  code: string;
  statusCode: number;
}

// Custom error class
class ImageUploadError extends Error implements UploadError {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'ImageUploadError';
  }
}

// Environment validation
const requiredEnvVars = {
  AWS_REGION: process.env.AWS_REGION,
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
  AWS_S3_BUCKET: process.env.AWS_S3_BUCKET,
  CLOUDFRONT_DOMAIN: process.env.CLOUDFRONT_DOMAIN,
};

for (const [key, value] of Object.entries(requiredEnvVars)) {
  if (!value) {
    const errorMsg = `Configuration Error: ${key} environment variable is not set.`;
    console.error(errorMsg);
    throw new Error(errorMsg);
  }
}

// S3 Client with retry configuration
const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
  maxAttempts: 3,
  retryMode: 'adaptive',
});

const S3_BUCKET_NAME = process.env.AWS_S3_BUCKET!;
const CLOUDFRONT_DOMAIN = process.env.CLOUDFRONT_DOMAIN!;

// Health check for S3 connectivity
// Only successful checks are cached (with a 5-minute TTL).
// A failed check is never stored so the next request retries live.
let s3HealthCheckCache: { result: true; expiresAt: number } | null = null;
const S3_HEALTH_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const checkS3Connection = async (): Promise<boolean> => {
  const now = Date.now();
  if (s3HealthCheckCache && now < s3HealthCheckCache.expiresAt) {
    return true; // cached healthy
  }
  try {
    await s3.send(new HeadBucketCommand({ Bucket: S3_BUCKET_NAME }));
    s3HealthCheckCache = { result: true, expiresAt: now + S3_HEALTH_CACHE_TTL_MS };
    return true;
  } catch (error) {
    // Don't cache failures — next request will retry
    s3HealthCheckCache = null;
    console.error('S3 Health Check Failed:', error);
    return false;
  }
};

// Structured logging
const log = {
  info: (message: string, meta?: any) => {
    console.log(JSON.stringify({
      level: 'info',
      message,
      timestamp: new Date().toISOString(),
      ...meta
    }));
  },
  error: (message: string, error?: any, meta?: any) => {
    console.error(JSON.stringify({
      level: 'error',
      message,
      error: error?.message || error,
      timestamp: new Date().toISOString(),
      ...meta
    }));
  },
  warn: (message: string, meta?: any) => {
    console.warn(JSON.stringify({
      level: 'warn',
      message,
      timestamp: new Date().toISOString(),
      ...meta
    }));
  }
};

// Generate secure filename
const generateSecureFilename = (): string => {
  const timestamp = Date.now();
  const randomSuffix = randomBytes(16).toString('hex');
  return `${timestamp}-${randomSuffix}`;
};

// Validate image buffer
const validateImageBuffer = async (buffer: Buffer, maxFileSize: number = MAX_FILE_SIZE) => {
  // Size validation
  if (!buffer || buffer.length === 0) {
    throw new ImageUploadError('No image data provided', 'INVALID_INPUT', 400);
  }

  if (buffer.length < MIN_FILE_SIZE) {
    throw new ImageUploadError('Image file too small', 'FILE_TOO_SMALL', 400);
  }

  if (buffer.length > maxFileSize) {
    throw new ImageUploadError(
      `Image file too large. Maximum size is ${Math.round(maxFileSize / 1024 / 1024)}MB`,
      'FILE_TOO_LARGE',
      413
    );
  }

  // Get and validate metadata
  let metadata;
  try {
    metadata = await sharp(buffer).metadata();
  } catch (error) {
    log.error('Sharp metadata extraction failed', error);
    throw new ImageUploadError('Invalid image format', 'INVALID_FORMAT', 400);
  }

  if (!metadata.format || !ALLOWED_FORMATS.includes(metadata.format as any)) {
    throw new ImageUploadError(
      `Unsupported image format. Allowed formats: ${ALLOWED_FORMATS.join(', ')}`,
      'UNSUPPORTED_FORMAT',
      400
    );
  }

  // Dimension validation
  if (metadata.width && metadata.width > MAX_DIMENSION) {
    throw new ImageUploadError(`Image width exceeds maximum of ${MAX_DIMENSION}px`, 'DIMENSION_TOO_LARGE', 400);
  }

  if (metadata.height && metadata.height > MAX_DIMENSION) {
    throw new ImageUploadError(`Image height exceeds maximum of ${MAX_DIMENSION}px`, 'DIMENSION_TOO_LARGE', 400);
  }

  return metadata;
};

// Process image with Sharp
const processImage = async (buffer: Buffer): Promise<{
  originalBuffer: Buffer;
  webpBuffer: Buffer;
  metadata: sharp.Metadata;
}> => {
  const metadata = await validateImageBuffer(buffer);

  try {
    // Process WebP conversion
    const webpBuffer = await sharp(buffer)
      .webp({
        quality: WEBP_QUALITY,
        effort: 4, // Good balance of compression vs speed
        smartSubsample: true
      })
      .toBuffer();

    return {
      originalBuffer: buffer,
      webpBuffer,
      metadata
    };
  } catch (error) {
    log.error('Sharp image processing failed', error);
    throw new ImageUploadError('Image processing failed', 'PROCESSING_ERROR', 500);
  }
};

// Upload to S3 with error handling
const uploadToS3 = async (
  key: string,
  buffer: Buffer,
  contentType: string
): Promise<string> => {
  const params = {
    Bucket: S3_BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    CacheControl: CACHE_CONTROL,
    // Security headers
    // ServerSideEncryption: 'AES256',
    Metadata: {
      'uploaded-at': new Date().toISOString(),
    }
  };

  try {
    await s3.send(new PutObjectCommand(params));
    return `https://${CLOUDFRONT_DOMAIN}/${key}`;
  } catch (error) {
    log.error('S3 upload failed', error, { key, contentType });
    throw new ImageUploadError('Failed to upload image to storage', 'UPLOAD_FAILED', 500);
  }
};

// Main upload function
async function uploadImgToS3({
  generatedImg,
  userId,
  maxFileSize = MAX_FILE_SIZE
}: UploadParams): Promise<UploadResult> {
  const startTime = performance.now();
  const requestId = randomBytes(8).toString('hex');

  log.info('Upload started', {
    requestId,
    userId,
    fileSize: generatedImg?.length || 0
  });

  try {
    // Health check
    const isS3Healthy = await checkS3Connection();
    if (!isS3Healthy) {
      throw new ImageUploadError('Storage service unavailable', 'SERVICE_UNAVAILABLE', 503);
    }

    // Process image
    let { originalBuffer, webpBuffer, metadata } = await processImage(generatedImg);

    // Compress original image if needed (ensure < 2MB)
    originalBuffer = await compressImageToTarget(originalBuffer);

    // Update metadata after compression (size might have changed, dimensions might have changed if resized)
    const compressedMetadata = await sharp(originalBuffer).metadata();
    metadata = { ...metadata, ...compressedMetadata };

    // Generate filenames
    const baseName = generateSecureFilename();
    const originalKey = `${baseName}.${metadata.format}`;
    const compressedKey = `${baseName}.webp`;

    // Parallel uploads for better performance
    const [originalImageUrl, compressedImageUrl] = await Promise.all([
      uploadToS3(originalKey, originalBuffer, `image/${metadata.format}`),
      uploadToS3(compressedKey, webpBuffer, 'image/webp')
    ]);

    const uploadTime = performance.now() - startTime;

    log.info('Upload completed successfully', {
      requestId,
      userId,
      originalSize: originalBuffer.length,
      compressedSize: webpBuffer.length,
      compressionRatio: Math.round((webpBuffer.length / originalBuffer.length) * 100),
      uploadTime: Math.round(uploadTime),
      format: metadata.format,
      dimensions: `${metadata.width}x${metadata.height}`
    });

    return {
      originalImageUrl,
      compressedImageUrl,
      // fileSize: originalBuffer.length,
      // originalFormat: metadata.format!,
      // uploadTime: Math.round(uploadTime)
    };

  } catch (error) {
    const uploadTime = performance.now() - startTime;

    // Log error with context
    log.error('Upload failed', error, {
      requestId,
      userId,
      uploadTime: Math.round(uploadTime),
      fileSize: generatedImg?.length || 0
    });

    // Re-throw known errors, wrap unknown ones
    if (error instanceof ImageUploadError) {
      throw error;
    }

    // Handle specific AWS errors
    if (error instanceof Error) {
      if (error.name === 'NoSuchBucket') {
        throw new ImageUploadError('Storage configuration error', 'CONFIG_ERROR', 500);
      }
      if (error.name === 'AccessDenied') {
        throw new ImageUploadError('Storage access denied', 'ACCESS_DENIED', 500);
      }
    }

    // Generic error for unknown cases
    throw new ImageUploadError('An unexpected error occurred during upload', 'UNKNOWN_ERROR', 500);
  }
}

export default uploadImgToS3;