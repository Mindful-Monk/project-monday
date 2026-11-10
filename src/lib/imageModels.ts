import { z } from 'zod';
import configuration from '@/config/image-models.json';
import { creditAmountSchema } from './creditValidation';
import { formatCredits } from './credits';

export const IMAGE_ASPECT_RATIOS = ['1:1', '3:2', '2:3', '16:9', '9:16', '4:3', '3:4', '21:9'] as const;
export type ImageAspectRatio = typeof IMAGE_ASPECT_RATIOS[number];
export const IMAGE_RESOLUTIONS = ['512', '768', '1K', '1.5K', '2K', '4K'] as const;
export type ImageResolution = typeof IMAGE_RESOLUTIONS[number];
export const IMAGE_QUALITIES = ['auto', 'low', 'medium', 'high', 'xhigh', 'max'] as const;
export type ImageQuality = typeof IMAGE_QUALITIES[number];
export const IMAGE_QUALITY_LABELS: Record<ImageQuality, string> = {
    auto: 'Auto', low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Maximum',
};
export const MAX_IMAGE_PROMPT_LENGTH = 5000;
export const IMAGE_REFERENCE_LIMIT = 3;
export const imageModelIdPattern = /^[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._:-]*$/i;
export function isImageModelId(id: string) { return id.length <= 200 && imageModelIdPattern.test(id); }

const modelConfigurationSchema = z.object({
    enabled: z.boolean().default(true),
    id: z.string().max(200).regex(imageModelIdPattern),
    name: z.string().trim().min(1).max(100),
    provider: z.string().trim().min(1).max(100),
    logo: z.string().regex(/^\/(?!\/)(?!.*\.\.)[a-z0-9/_\-.]+\.(?:svg|png|webp|jpe?g)$/i, 'Use a local logo path, such as /model-logos/provider.png.').optional(),
    logoInvert: z.boolean().default(false),
    description: z.string().max(600).default(''),
    credits: creditAmountSchema,
    aspectRatios: z.array(z.enum(IMAGE_ASPECT_RATIOS)).min(1),
    minReferences: z.number().int().min(0).max(IMAGE_REFERENCE_LIMIT).default(0),
    maxReferences: z.number().int().min(0).max(IMAGE_REFERENCE_LIMIT).default(IMAGE_REFERENCE_LIMIT),
    supportsAspectRatio: z.boolean().default(true),
    supportsCount: z.boolean().default(true),
    outputFormat: z.enum(['png', 'jpeg', 'webp']).nullable().default(null),
    resolution: z.enum(IMAGE_RESOLUTIONS).nullable().default(null),
    resolutionOptions: z.array(z.enum(IMAGE_RESOLUTIONS)).default([]),
    resolutionCredits: z.partialRecord(z.enum(IMAGE_RESOLUTIONS), creditAmountSchema).default({}),
    quality: z.enum(IMAGE_QUALITIES).nullable().default(null),
    qualityOptions: z.array(z.enum(IMAGE_QUALITIES)).default([]),
    qualityCredits: z.partialRecord(z.enum(IMAGE_QUALITIES), creditAmountSchema).default({}),
    resolutionQualityCredits: z.partialRecord(z.enum(IMAGE_RESOLUTIONS), z.partialRecord(z.enum(IMAGE_QUALITIES), creditAmountSchema)).default({}),
    unavailableReason: z.string().trim().min(1).max(200).optional(),
}).refine(model => model.minReferences <= model.maxReferences, { message: 'minReferences cannot exceed maxReferences.', path: ['minReferences'] })
    .refine(model => !model.qualityOptions.length || (model.quality !== null && model.qualityOptions.includes(model.quality)), {
        message: 'Choose a default quality from qualityOptions.', path: ['quality'],
    }).refine(model => !Object.keys(model.qualityCredits).length || (
        model.qualityOptions.every(quality => model.qualityCredits[quality] !== undefined) &&
        Object.keys(model.qualityCredits).every(quality => model.qualityOptions.includes(quality as ImageQuality))
    ), {
        message: 'qualityCredits must price every qualityOption and cannot include unsupported qualities.', path: ['qualityCredits'],
    }).refine(model => !model.resolutionOptions.length || (model.resolution !== null && model.resolutionOptions.includes(model.resolution)), {
        message: 'Choose a default resolution from resolutionOptions.', path: ['resolution'],
    }).refine(model => !Object.keys(model.resolutionCredits).length || (
        model.resolutionOptions.every(resolution => model.resolutionCredits[resolution] !== undefined) &&
        Object.keys(model.resolutionCredits).every(resolution => model.resolutionOptions.includes(resolution as ImageResolution))
    ), {
        message: 'resolutionCredits must price every resolutionOption and cannot include unsupported resolutions.', path: ['resolutionCredits'],
    }).refine(model => !Object.keys(model.resolutionQualityCredits).length || (
        model.resolutionOptions.length > 0 && model.qualityOptions.length > 0 &&
        model.resolutionOptions.every(resolution => {
            const prices = model.resolutionQualityCredits[resolution];
            return prices && model.qualityOptions.every(quality => prices[quality] !== undefined) &&
                Object.keys(prices).every(quality => model.qualityOptions.includes(quality as ImageQuality));
        }) && Object.keys(model.resolutionQualityCredits).every(resolution => model.resolutionOptions.includes(resolution as ImageResolution))
    ), {
        message: 'resolutionQualityCredits must price every supported resolution/quality combination and contain no unsupported choices.', path: ['resolutionQualityCredits'],
    }).refine(model => [model.qualityCredits, model.resolutionCredits, model.resolutionQualityCredits].filter(prices => Object.keys(prices).length > 0).length <= 1, {
        message: 'Configure only one of qualityCredits, resolutionCredits, or resolutionQualityCredits for a model.', path: ['resolutionQualityCredits'],
    });

export const imageModelConfigurationSchema = z.object({
    defaultModel: z.string().max(200).optional(),
    models: z.array(modelConfigurationSchema),
}).superRefine((config, context) => {
    const ids = new Set<string>();
    config.models.forEach((model, index) => {
        if (ids.has(model.id)) context.addIssue({ code: 'custom', path: ['models', index, 'id'], message: 'Each image model ID must be unique.' });
        ids.add(model.id);
    });
});

export interface ImageModel {
    id: string; name: string; provider: string; description: string; logo?: string; logoInvert?: boolean;
    credits: number; isFree: boolean; aspectRatios: string[];
    minReferences: number; maxReferences: number; supportsCount: boolean;
    supportsAspectRatio: boolean; outputFormat?: 'png' | 'jpeg' | 'webp'; unavailableReason?: string;
    resolution?: ImageResolution;
    resolutionOptions: ImageResolution[];
    resolutionCredits: Partial<Record<ImageResolution, number>>;
    quality?: ImageQuality;
    qualityOptions: ImageQuality[];
    qualityCredits: Partial<Record<ImageQuality, number>>;
    resolutionQualityCredits: Partial<Record<ImageResolution, Partial<Record<ImageQuality, number>>>>;
}
export interface ImageModelCatalog { models: ImageModel[]; }

const parsed = imageModelConfigurationSchema.safeParse(configuration);
if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(`Invalid src/config/image-models.json (${issue.path.join('.')}): ${issue.message}`);
}

/** Only enabled rows from the manually maintained configuration are selectable. */
export const IMAGE_MODELS: ImageModel[] = parsed.data.models.filter(model => model.enabled).map(model => ({
    ...model,
    isFree: model.credits === 0 ||
        (model.qualityOptions.length > 0 && model.qualityOptions.every(quality => model.qualityCredits[quality] === 0)) ||
        (model.resolutionOptions.length > 0 && model.resolutionOptions.every(resolution => model.resolutionCredits[resolution] === 0)) ||
        (model.resolutionOptions.length > 0 && model.qualityOptions.length > 0 && model.resolutionOptions.every(resolution => model.qualityOptions.every(quality => model.resolutionQualityCredits[resolution]?.[quality] === 0))),
    outputFormat: model.outputFormat ?? undefined,
    resolution: model.resolution ?? undefined, quality: model.quality ?? undefined,
}));
export const DEFAULT_IMAGE_MODEL_ID = IMAGE_MODELS.find(model => model.id === parsed.data.defaultModel)?.id || IMAGE_MODELS[0]?.id || '';

export function getImageModel(id: string) { return IMAGE_MODELS.find(model => model.id === id); }

export function isSupportedImageQuality(model: ImageModel, quality: ImageQuality | undefined) {
    return quality === undefined || model.qualityOptions.includes(quality);
}

export function isSupportedImageResolution(model: ImageModel, resolution: ImageResolution | undefined) {
    return resolution === undefined || (model.resolutionOptions.length ? model.resolutionOptions.includes(resolution) : resolution === model.resolution);
}

/** Server-owned app prices, shared by quotes, balance checks, reservations, and workers. */
export function getImageCreditCost(model: ImageModel, quality: ImageQuality | undefined = model.quality, resolution: ImageResolution | undefined = model.resolution): number {
    if (model.credits === 0) return 0;
    return (resolution && quality ? model.resolutionQualityCredits[resolution]?.[quality] : undefined) ??
        (resolution ? model.resolutionCredits[resolution] : undefined) ??
        (quality ? model.qualityCredits[quality] : undefined) ?? model.credits;
}

export function getImageModelPriceLabel(model: ImageModel, showLabel = true): string {
    const qualities = model.qualityOptions.length ? model.qualityOptions : [model.quality];
    const resolutions = model.resolutionOptions.length ? model.resolutionOptions : [model.resolution];
    const costs = qualities.flatMap(quality => resolutions.map(resolution => getImageCreditCost(model, quality, resolution)));
    const min = Math.min(...costs), max = Math.max(...costs);
    if (max === 0) return 'Free';
    if (min !== max) return `${formatCredits(min)}–${formatCredits(max)}${showLabel ? ' credits' : ''}`;
    return `${formatCredits(min)}${showLabel ? ` ${min === 1 ? 'credit' : 'credits'}` : ''}`;
}
