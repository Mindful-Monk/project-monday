// Custom hook for calculating image generation credit cost

import { useMemo } from 'react';
import { Control, useWatch } from 'react-hook-form';
import { FormData } from '@/lib/api/thumbnailGenerateApi';

type CreditInputs = Pick<FormData, 'modelVersion' | 'faceImages' | 'referenceImages' | 'style'>;

/** Pure credit-cost calculation — usable outside React (e.g. in submit handlers). */
export const getCreditCost = ({ modelVersion, faceImages, referenceImages, style }: Partial<CreditInputs>): string => {
    const hasFace = !!faceImages && faceImages.length > 0;
    const hasReference = !!referenceImages && referenceImages.length > 0;
    const hasStyle = !!style && style.trim() !== '';

    if (modelVersion === 'V3') return hasFace ? "3" : "2";
    if (modelVersion === 'V4') return (hasFace || hasReference || hasStyle) ? "4" : "3";
    if (modelVersion === 'V4_mini') return (hasFace || hasReference || hasStyle) ? "2" : "1";
    return "4";
};

interface UseCreditCalculationProps {
    control: Control<FormData>;
}

/**
 * Subscribes (via `useWatch`) only to the fields that affect cost, so only the
 * component calling this hook re-renders when they change — not the whole form host.
 */
export const useCreditCalculation = ({ control }: UseCreditCalculationProps) => {
    const [modelVersion, faceImages, referenceImages, style] = useWatch({
        control,
        name: ['modelVersion', 'faceImages', 'referenceImages', 'style'],
    });

    return useMemo(
        () => getCreditCost({ modelVersion, faceImages, referenceImages, style }),
        [modelVersion, faceImages, referenceImages, style]
    );
};
