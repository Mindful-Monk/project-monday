/** One price calculation for the server and the displayed generation cost. */
import { getImageCreditCost, getImageModel, type ImageQuality, type ImageResolution } from './imageModels';
interface ThumbnailCreditInputs {
    modelVersion?: string;
    inputMode?: string;
    faceImages?: readonly string[];
    referenceImages?: readonly string[];
    styleImages?: readonly string[];
    style?: string;
    quality?: ImageQuality;
    resolution?: ImageResolution;
}
export function thumbnailCreditCost({ modelVersion, inputMode, faceImages, referenceImages, styleImages, style, quality, resolution }: ThumbnailCreditInputs): number {
    const imageModel = getImageModel(modelVersion || '');
    if (imageModel) return getImageCreditCost(imageModel, quality, resolution);
    const hasFace = Boolean(faceImages?.length);
    const hasReferences = inputMode === 'videoLink' || Boolean(referenceImages?.length);
    const hasStyle = Boolean(style?.trim() || styleImages?.length);
    if (modelVersion === 'V3') return hasFace ? 4 : 3;
    if (modelVersion === 'V4') return hasFace || hasReferences || hasStyle ? 4 : 3;
    if (modelVersion === 'V4_mini') return hasFace || hasReferences || hasStyle ? 2 : 1;
    return 4;
}
