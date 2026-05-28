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
        const referenceImgVal = form.watch("referenceImages");
        const styleVal = form.watch("style");

        const hasFace = !!faceImgVal && faceImgVal.length > 0;
        const hasReference = !!referenceImgVal && referenceImgVal.length > 0;
        const hasStyle = !!styleVal && styleVal.trim() !== '';

        if (currentModelVersion === 'V3') {
            setCreditCost(hasFace ? "4" : "3");
        } else if (currentModelVersion === 'V4') {
            setCreditCost((hasFace || hasReference || hasStyle) ? "5" : "4");
        } else if (currentModelVersion === 'V4_mini') {
            setCreditCost((hasFace || hasReference || hasStyle) ? "3" : "2");
        } else {
            setCreditCost("4");
        }
    }, [form.watch("modelVersion"), form.watch("faceImages"), form.watch("referenceImages"), form.watch("style")]);

    return creditCost;
};
