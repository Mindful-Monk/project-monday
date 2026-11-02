'use client';
import studio from './StudioComposer.module.css';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { X } from 'lucide-react';
import type { FormData } from '@/lib/api/thumbnailGenerateApi';

export default function GenerationSelectionSummary({ form }: { form: UseFormReturn<FormData> }) {
    const [style, styleName, faces, references, includeText, thumbnailText, instructions, includePerson, ratio, model, similarity] = useWatch({
        control: form.control,
        name: ['style', 'styleName', 'faceImages', 'referenceImages', 'includeText', 'textOnThumbnail', 'customInstructions', 'includePerson', 'aspectRatio', 'modelVersion', 'referenceSimilarity'],
    });
    const images = [
        ...(faces ?? []).map((src, index) => ({ src, index, field: 'faceImages' as const, label: `Face ${index + 1}` })),
        ...(references ?? []).map((src, index) => ({ src, index, field: 'referenceImages' as const, label: `Reference ${index + 1}` })),
    ];
    const details: { label: string; title?: string }[] = [];
    if (style) details.push({ label: `Style: ${styleName || 'Selected'}` });
    if (includeText === 'no') details.push({ label: 'No text' });
    else if (thumbnailText?.trim()) details.push({ label: `Text: ${thumbnailText.trim()}` });
    else if (includeText === 'yes') details.push({ label: 'Text on' });
    if (includePerson === 'yes' || includePerson === 'no') details.push({ label: includePerson === 'yes' ? 'Person on' : 'No person' });
    if (instructions?.trim()) details.push({ label: 'Instructions added', title: instructions.trim() });
    if (references?.length && similarity && similarity !== 3) details.push({ label: `Reference match: ${similarity * 20}%` });
    if (ratio && ratio !== '16:9') details.push({ label: ratio === '1:1' ? '1:1 · Square' : ratio === '9:16' ? '9:16 · Portrait' : ratio });
    if (model && model !== 'V4') details.push({ label: model === 'V4_mini' ? 'V4 Mini' : model });
    if (!images.length && !details.length) return null;
    return <div aria-label="Selected settings" className={studio.summary}>
        {images.length > 0 && <div className={studio.attachments}>
            {images.map(image => <div key={`${image.field}-${image.index}`} className={studio.attachment}>
                <img src={image.src} alt={image.label} className="h-full w-full rounded-lg object-cover" />
                <button type="button" aria-label={`Remove ${image.label.toLowerCase()}`} onClick={() => form.setValue(image.field, (form.getValues(image.field) ?? []).filter((_, index) => index !== image.index), { shouldValidate: true })} className={studio.removeAttachment}>
                    <X className="h-3 w-3" />
                </button>
            </div>)}
        </div>}
        {details.length > 0 && <div className={studio.summaryMeta}>
            {details.map(detail => <span key={detail.label} title={detail.title || detail.label}>{detail.label}</span>)}
        </div>}
    </div>;
}
