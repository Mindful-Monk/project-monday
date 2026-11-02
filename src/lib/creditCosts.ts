/** One price calculation for the server and the displayed generation cost. */
interface ThumbnailCreditInputs {
    modelVersion?: string;
    inputMode?: string;
    faceImages?: readonly string[];
    referenceImages?: readonly string[];
    styleImages?: readonly string[];
    style?: string;
}
export function thumbnailCreditCost({ modelVersion, inputMode, faceImages, referenceImages, styleImages, style }: ThumbnailCreditInputs): number {
    const hasFace = Boolean(faceImages?.length);
    const hasReferences = inputMode === 'videoLink' || Boolean(referenceImages?.length);
    const hasStyle = Boolean(style?.trim() || styleImages?.length);
    if (modelVersion === 'V3') return hasFace ? 4 : 3;
    if (modelVersion === 'V4') return hasFace || hasReferences || hasStyle ? 4 : 3;
    if (modelVersion === 'V4_mini') return hasFace || hasReferences || hasStyle ? 2 : 1;
    return 4;
}
