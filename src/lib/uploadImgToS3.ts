import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp";

interface UploadParams {
  generatedImg: Buffer;
}

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const S3_BUCKET_NAME = process.env.AWS_S3_BUCKET;
const CLOUDFRONT_DOMAIN = process.env.CLOUDFRONT_DOMAIN;

if (!S3_BUCKET_NAME) {
  const errorMsg = "Configuration Error: AWS_S3_BUCKET environment variable is not set.";
  console.error(errorMsg);
  throw new Error(errorMsg);
}
if (!CLOUDFRONT_DOMAIN) {
  const errorMsg = "Configuration Error: CLOUDFRONT_DOMAIN environment variable is not set.";
  console.error(errorMsg);
  throw new Error(errorMsg);
}

async function uploadImgToS3({ generatedImg }: UploadParams) {
  if (!generatedImg || generatedImg.length === 0) {
    console.error("Upload Error: No image data provided.");
    throw new Error("No image data provided.");
  }

  // Redundant if module-level checks always throw and halt, but good for defense.
  if (!S3_BUCKET_NAME || !CLOUDFRONT_DOMAIN) {
    console.error("Upload Error: S3 bucket name or CloudFront domain is not configured (checked in function).");
    throw new Error("Server configuration error for image uploads (checked in function).");
  }

  const inputBuffer = Buffer.from(generatedImg);

  const timestamp = Date.now();
  const uniqueId = uuidv4();
  const baseName = `${timestamp}-${uniqueId}`;

  let originalImageS3Key: string;
  let originalImageContentType: string;
  const originalUploadBuffer = inputBuffer;
  let webpBuffer: Buffer;

  try { 
    let metadata;
    try {
      metadata = await sharp(inputBuffer).metadata();
    } catch (metaError) {
      console.error("Sharp Metadata Error: Could not get metadata from input buffer.", metaError);
      throw new Error("Invalid image data: failed to read image metadata."); // Caught by outer catch
    }

    if (!metadata.format) {
      console.error("Sharp Metadata Error: Image format could not be determined.");
      throw new Error("Invalid image data: image format unknown."); // Caught by outer catch
    }
    originalImageContentType = `image/${metadata.format}`;
    originalImageS3Key = `${baseName}.${metadata.format}`; // Corrected: added dot

    const originalParams = {
      Bucket: S3_BUCKET_NAME,
      Key: originalImageS3Key,
      Body: originalUploadBuffer,
      ContentType: originalImageContentType,
      CacheControl: "max-age=31536000", // 1 year
    };

    // --- Compressed (WebP) Image Handling ---
    const compressedImageS3Key = `${baseName}.webp`;
    try {
      webpBuffer = await sharp(inputBuffer)
        .webp({ quality: 80 })
        .toBuffer();
    } catch (sharpError) {
      console.error("Sharp Compression Error: Failed to convert image to WebP.", sharpError);
      throw new Error("Image compression to WebP failed."); // Caught by outer catch
    }

    const compressedParams = {
      Bucket: S3_BUCKET_NAME,
      Key: compressedImageS3Key,
      Body: webpBuffer,
      ContentType: "image/webp",
      CacheControl: "max-age=31536000", // 1 year
    };

    // --- S3 Uploads ---
    // Upload original image
    await s3.send(new PutObjectCommand(originalParams));
    const originalImageUrl = `https://${CLOUDFRONT_DOMAIN}/${originalImageS3Key}`;

    // Upload compressed image
    await s3.send(new PutObjectCommand(compressedParams));
    const compressedImageUrl = `https://${CLOUDFRONT_DOMAIN}/${compressedImageS3Key}`;

    console.log("Successfully uploaded original and compressed images to S3.");
    return { originalImageUrl, compressedImageUrl };

  } catch (error) { // This single catch handles errors from metadata, sharp processing, or S3 uploads
    // Errors thrown from nested try-catch blocks (like for sharp metadata or webp conversion) will be caught here.
    console.error("uploadImgToS3 Overall Processing Error:", error);
    // Re-throw the error so the caller is aware.
    // Ensure it's an Error object if it's not already.
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("An unexpected error occurred during image processing and S3 upload.");
  }
}

export default uploadImgToS3;