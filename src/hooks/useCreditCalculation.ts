// Custom hook for calculating image generation credit cost

import { useMemo } from 'react';
import { Control, useWatch } from 'react-hook-form';
import { FormData } from '@/lib/api/thumbnailGenerateApi';
import { thumbnailCreditCost } from '@/lib/creditCosts';

type CreditInputs = Pick<FormData, 'modelVersion' | 'inputMode' | 'faceImages' | 'referenceImages' | 'styleImages' | 'style' | 'quality' | 'resolution'>;

/** Pure credit-cost calculation — usable outside React (e.g. in submit handlers). */
export const getCreditCost = (inputs: Partial<CreditInputs>): string => String(thumbnailCreditCost(inputs));

interface UseCreditCalculationProps {
    control: Control<FormData>;
}

/**
 * Subscribes (via `useWatch`) only to the fields that affect cost, so only the
 * component calling this hook re-renders when they change — not the whole form host.
 */
export const useCreditCalculation = ({ control }: UseCreditCalculationProps) => {
    const [modelVersion, inputMode, faceImages, referenceImages, styleImages, style, quality, resolution] = useWatch({
        control,
        name: ['modelVersion', 'inputMode', 'faceImages', 'referenceImages', 'styleImages', 'style', 'quality', 'resolution'],
    });

    return useMemo(
        () => getCreditCost({ modelVersion, inputMode, faceImages, referenceImages, styleImages, style, quality, resolution }),
        [modelVersion, inputMode, faceImages, referenceImages, styleImages, style, quality, resolution]
    );
};
