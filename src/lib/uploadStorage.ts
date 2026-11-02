import { S3Client, PutObjectCommand, DeleteObjectsCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
const storage = new S3Client({ region: process.env.AWS_REGION!, credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID!, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY! } });
export async function storeUpload(userId: string, image: Buffer, preview: Buffer, png: boolean) {
    const bucket = process.env.AWS_S3_BUCKET, domain = process.env.CLOUDFRONT_DOMAIN;
    if (!bucket || !domain) throw new Error('Upload storage is unavailable.');
    const base = `uploads/${userId}/${randomUUID()}`, originalKey = `${base}.${png ? 'png' : 'jpg'}`, previewKey = `${base}-preview.webp`;
    try {
        await storage.send(new PutObjectCommand({ Bucket: bucket, Key: originalKey, Body: image, ContentType: png ? 'image/png' : 'image/jpeg', CacheControl: 'private, max-age=86400' }));
        await storage.send(new PutObjectCommand({ Bucket: bucket, Key: previewKey, Body: preview, ContentType: 'image/webp', CacheControl: 'private, max-age=86400' }));
    } catch (error) { await removeUploadObjects([originalKey, previewKey]).catch(() => {}); throw error; }
    return { url: `https://${domain}/${originalKey}`, thumbnailUrl: `https://${domain}/${previewKey}` };
}
export async function removeUploadObjects(keys: string[]) {
    for (let offset = 0; offset < keys.length; offset += 1000) {
        const response = await storage.send(new DeleteObjectsCommand({ Bucket: process.env.AWS_S3_BUCKET!, Delete: { Objects: keys.slice(offset, offset + 1000).map(Key => ({ Key })) } }));
        if (response.Errors?.length) throw new Error('Could not remove uploaded files.');
    }
}
