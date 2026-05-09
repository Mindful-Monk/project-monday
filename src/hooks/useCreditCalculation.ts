// Custom hook for calculating image generation credit cost

import { useEffect, useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { FormData } from '@/lib/api/thumbnailGenerateApi';

interface UseCreditCalculationProps {
    form: UseFormReturn<FormData>;
}

export const useCreditCalculation = ({ form }: UseCreditCalculationProps) => {
    const [creditCost, setCreditCost] = useState("4");

    useEffect(() => {
        const currentModelVersion = form.watch("modelVersion");
        const faceImgVal = form.watch("faceImages");
        const hasFace = !!faceImgVal && faceImgVal.length > 0;

        if (currentModelVersion === 'V1') {
            setCreditCost("1");
        } else if (currentModelVersion === 'V2') {
            setCreditCost(hasFace ? "3" : "2");
        } else if (currentModelVersion === 'V2_Fast') {
            setCreditCost(hasFace ? "2" : "1");
        } else if (currentModelVersion === 'V3') {
            setCreditCost(hasFace ? "4" : "3");
        }
        else if (currentModelVersion === 'V4') {
            setCreditCost(hasFace ? "5" : "4");
        }
    }, [form.watch("modelVersion"), form.watch("faceImages")]);

    return creditCost;
};
