import 'server-only';
import { z } from 'zod';
import { getImageCreditCost, IMAGE_ASPECT_RATIOS, IMAGE_QUALITIES, IMAGE_RESOLUTIONS, IMAGE_REFERENCE_LIMIT, MAX_IMAGE_PROMPT_LENGTH, imageModelIdPattern, isSupportedImageQuality, isSupportedImageResolution } from '@/lib/imageModels';
import { humanizeError } from '@/lib/humanizeError';
import { trustedUploadUrl } from '@/lib/uploadValidation';
import { currentImageModel } from './modelCatalog';
import { sameCredits } from '@/lib/credits';
import { MAX_GENERATED_IMAGE_BYTES } from './imageLimits';
export { MAX_GENERATED_IMAGE_BYTES } from './imageLimits';

export const imageGenerationSchema = z.object({
    prompt: z.string().trim().min(1, 'Describe the image you want to create.').max(MAX_IMAGE_PROMPT_LENGTH),
    model: z.string().max(200).regex(imageModelIdPattern, 'Choose an available image model.'),
    aspectRatio: z.enum(IMAGE_ASPECT_RATIOS),
    quality: z.enum(IMAGE_QUALITIES).optional(),
    resolution: z.enum(IMAGE_RESOLUTIONS).optional(),
    instructions: z.string().trim().max(1000).optional(),
    referenceImages: z.array(z.string().max(2048).refine(trustedUploadUrl, 'Choose images from your uploads.')).max(IMAGE_REFERENCE_LIMIT).optional(),
});

/** The unified image endpoint supports all of the curated models. */
export async function generateOpenRouterImage(input: z.infer<typeof imageGenerationSchema>, quotedCredits?: number): Promise<Buffer> {
    const data = imageGenerationSchema.parse(input);
    const key = process.env.OPENROUTER_API_KEY;
    if (!key) throw new Error('Image generation service unavailable.');
    const model = await currentImageModel(data.model);
    if (!model || model.unavailableReason || model.credits === null) throw new Error('Choose an available image model.');
    if (!isSupportedImageQuality(model, data.quality)) throw new Error('Choose a quality supported by this model.');
    if (!isSupportedImageResolution(model, data.resolution)) throw new Error('Choose a resolution supported by this model.');
    const quality = data.quality ?? model.quality;
    const resolution = data.resolution ?? model.resolution;
    const cost = getImageCreditCost(model, quality, resolution);
    if (quotedCredits !== undefined && !sameCredits(cost, quotedCredits)) throw new Error('The model price changed. Reload this page and try again.');
    if (model.supportsAspectRatio && !model.aspectRatios.includes(data.aspectRatio)) throw new Error('Choose an aspect ratio supported by this model.');
    if ((data.referenceImages?.length || 0) < model.minReferences || (data.referenceImages?.length || 0) > model.maxReferences) throw new Error('Choose the supported number of attached images for this model.');
    const response = await fetch('https://openrouter.ai/api/v1/images', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: data.model,
            prompt: [data.prompt, data.instructions].filter(Boolean).join('\n\n'),
            ...(model.supportsAspectRatio ? { aspect_ratio: data.aspectRatio } : {}),
            ...(model.supportsCount ? { n: 1 } : {}),
            ...(model.outputFormat ? { output_format: model.outputFormat } : {}),
            ...(resolution ? { resolution } : {}),
            ...(quality ? { quality } : {}),
            ...(data.referenceImages?.length ? { input_references: data.referenceImages.map(url => ({ type: 'image_url', image_url: { url } })) } : {}),
        }),
        signal: AbortSignal.timeout(240_000),
        cache: 'no-store',
    });
    if (!response.ok) {
        // Provider billing/authentication errors must never look like app balance errors.
        if ([401, 402, 403].includes(response.status)) throw new Error('Image generation service unavailable.');
        if (response.status === 429) throw new Error('Image generation rate limit exceeded.');
        if ([408, 504, 524].includes(response.status)) throw new Error('Image generation timed out.');
        const failure = await response.json().catch(() => null);
        throw new Error(humanizeError(failure?.error || 'Image generation failed.'));
    }
    const result = await response.json();
    if (result.error) throw new Error(humanizeError(result.error));
    const image = result.data?.[0];
    if (typeof image?.b64_json !== 'string' || !image.b64_json.length) throw new Error('No image returned. Please try again.');
    // Storage validates actual bytes and dimensions too. Never fetch provider-supplied URLs.
    if (image.b64_json.length > 4 * Math.ceil(MAX_GENERATED_IMAGE_BYTES / 3)) throw new Error('Generated image is too large. Please try again.');
    if (image.media_type && !['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(image.media_type)) throw new Error('Unsupported image format returned.');
    const buffer = Buffer.from(image.b64_json, 'base64');
    if (buffer.length > MAX_GENERATED_IMAGE_BYTES) throw new Error('Generated image is too large. Please try again.');
    return buffer;
}
