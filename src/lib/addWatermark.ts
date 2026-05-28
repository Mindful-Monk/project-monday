import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

/**
 * Adds a small neamx logo watermark to an image buffer.
 * Used exclusively for Free plan generated thumbnails.
 */
export async function addWatermark(imageBuffer: Buffer): Promise<Buffer> {
  const metadata = await sharp(imageBuffer).metadata();
  const width = metadata.width || 1280;
  const height = metadata.height || 720;

  const logoPath = path.join(process.cwd(), 'public', 'watermark.webp');

  try {
    if (fs.existsSync(logoPath)) {
      const watermarkWidth = Math.max(80, Math.round(width * 0.09));

      const logoBuffer = await sharp(logoPath)
        .resize({ width: watermarkWidth })
        .toBuffer();

      const logoMetadata = await sharp(logoBuffer).metadata();
      const logoW = logoMetadata.width || watermarkWidth;
      const logoH = logoMetadata.height || Math.round(watermarkWidth * 0.3); // fallback estimate

      const marginRight = Math.round(width * 0.025);
      const marginBottom = Math.round(height * 0.04);
      const left = width - logoW - marginRight;
      const top = height - logoH - marginBottom;

      return await sharp(imageBuffer)
        .composite([{
          input: logoBuffer,
          top: Math.max(0, top),
          left: Math.max(0, left),
        }])
        .toBuffer();
    }
  } catch (err) {
    console.error("Failed to apply logo watermark, falling back to SVG text:", err);
  }

  // Fallback to text SVG watermark if logo is not found or fails to load
  const fontSize = Math.max(12, Math.round(width * 0.014));
  const padding = Math.round(fontSize * 0.55);
  const text = 'neamx.com';

  const charWidth = fontSize * 0.6;
  const textWidth = Math.round(text.length * charWidth);
  const textHeight = Math.round(fontSize * 1.15);

  const badgeW = textWidth + padding * 1.6;
  const badgeH = textHeight + padding * 0.7;

  const svg = `
<svg width="${badgeW}" height="${badgeH}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${badgeW}" height="${badgeH}" rx="${badgeH / 2}" ry="${badgeH / 2}"
        fill="rgba(0,0,0,0.45)" />
  <text
    x="${badgeW / 2}" y="${badgeH / 2 + fontSize * 0.35}"
    font-family="Arial, Helvetica, sans-serif"
    font-size="${fontSize}"
    font-weight="bold"
    fill="rgba(255,255,255,0.75)"
    text-anchor="middle"
    letter-spacing="0.5"
  >${text}</text>
</svg>`;

  const svgBuffer = Buffer.from(svg);
  const marginRight = Math.round(width * 0.02);
  const marginBottom = Math.round(height * 0.03);
  const left = width - badgeW - marginRight;
  const top = height - badgeH - marginBottom;

  return await sharp(imageBuffer)
    .composite([{
      input: svgBuffer,
      top: Math.max(0, top),
      left: Math.max(0, left),
    }])
    .toBuffer();
}
