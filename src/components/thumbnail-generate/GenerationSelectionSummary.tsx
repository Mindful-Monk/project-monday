'use client';
import studio from './StudioComposer.module.css';
import { useState } from 'react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { FormData } from '@/lib/api/thumbnailGenerateApi';
import { getImageModel } from '@/lib/imageModels';

export default function GenerationSelectionSummary({ form, generalImage }: { form: UseFormReturn<FormData>; generalImage?: boolean }) {
    const [preview, setPreview] = useState<string | null>(null);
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
    if (!generalImage && references?.length && similarity && similarity !== 3) details.push({ label: `Reference match: ${similarity * 20}%` });
    if (ratio && ratio !== '16:9') details.push({ label: ratio === '1:1' ? '1:1 · Square' : ratio === '9:16' ? '9:16 · Portrait' : ratio });
    if (model && model !== 'V4') details.push({ label: getImageModel(model)?.name || (model === 'V4_mini' ? 'V4 Mini' : model) });
    if (generalImage) details.length = 0;
    if (!images.length && !details.length) return null;
    return <div aria-label="Selected settings" className={studio.summary} data-general-image={generalImage || undefined}>
        {images.length > 0 && <div className={studio.attachments}>
            {images.map(image => <div key={`${image.field}-${image.index}`} className={studio.attachment}>
                <Popover open={preview === `${image.field}-${image.index}`} onOpenChange={open => setPreview(open ? `${image.field}-${image.index}` : null)}>
                    <PopoverTrigger asChild>
                        <button type="button" className={studio.attachmentPreviewTrigger} aria-label={`Preview ${image.label.toLowerCase()}`} title="Preview image">
                            <img src={image.src} alt={image.label} />
                        </button>
                    </PopoverTrigger>
                    <PopoverContent side="top" align="start" sideOffset={10} collisionPadding={12} className={studio.attachmentPreviewPopup} aria-label={`${image.label} preview`}>
                        <div className={studio.attachmentPreviewHeader}>
                            <span>{image.label}</span>
                            <button type="button" className={studio.iconButton} aria-label="Close image preview" onClick={() => setPreview(null)}><X size={15} aria-hidden="true" /></button>
                        </div>
                        <img src={image.src} alt={image.label} className={studio.attachmentPreviewImage} />
                    </PopoverContent>
                </Popover>
                <button type="button" aria-label={`Remove ${image.label.toLowerCase()}`} onClick={() => {
                    setPreview(null);
                    form.setValue(image.field, (form.getValues(image.field) ?? []).filter((_, index) => index !== image.index), { shouldValidate: true });
                }} className={studio.removeAttachment}>
                    <X className="h-3 w-3" aria-hidden="true" />
                </button>
            </div>)}
        </div>}
        {details.length > 0 && <div className={studio.summaryMeta}>
            {details.map(detail => <span key={detail.label} title={detail.title || detail.label}>{detail.label}</span>)}
        </div>}
    </div>;
}
