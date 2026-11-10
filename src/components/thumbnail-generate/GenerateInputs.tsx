'use client';
import { useId, useState, useRef, useLayoutEffect, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { ArrowUp, ChevronDown, Loader2, Settings2 } from 'lucide-react';
import type { FormData } from '@/lib/api/thumbnailGenerateApi';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { TextFieldSection } from './TextFieldSection';
import { FaceFieldSection } from './FaceFieldSection';
import { ReferenceImageFieldSection } from './ReferenceImageFieldSection';
import type { InputMode } from './InputModeSelector';
import { useCreditCalculation } from '@/hooks/useCreditCalculation';
import GenerationSelectionSummary from './GenerationSelectionSummary';
import CreditCost from './CreditCost';
import studio from './StudioComposer.module.css';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { DEFAULT_IMAGE_MODEL_ID, getImageCreditCost, isSupportedImageResolution, type ImageModelCatalog } from '@/lib/imageModels';
import ImageAspectRatioPicker from './ImageAspectRatioPicker';
import ImageModelPicker from './ImageModelPicker';
import ImageQualityPicker from './ImageQualityPicker';
import ImageResolutionPicker from './ImageResolutionPicker';

const GenerationOptions = dynamic(() => import('./GenerationOptions'), {
    loading: () => <LoadingSkeleton variant="options" label="Loading options…" />,
});
interface Props {
    generalImage?: boolean;
    imageCatalog?: ImageModelCatalog;
    form: UseFormReturn<FormData>;
    userPlan?: string;
    inputMode: InputMode;
    modelVersion: string;
    onModelVersionChange: (version: string) => void;
    isLoading: boolean;
    linkLoading: boolean;
    onSubmit: (data: FormData) => Promise<void>;
    feedback?: ReactNode;
}
const inputCopy = {
    videoTitle: { label: 'What’s your video about?', placeholder: 'Enter your video title…', rows: 2 },
    prompt: { label: 'Describe your thumbnail', placeholder: 'Describe the thumbnail you have in mind…', rows: 2 },
    script: { label: 'Paste your video script', placeholder: 'Paste your script. We’ll find the thumbnail concept.', rows: 3 },
    videoLink: { label: 'Paste a YouTube link', placeholder: 'Paste a YouTube link…', rows: 2 },
};

export default function GenerateInputs(props: Props) {
    const { form, userPlan, inputMode, isLoading, linkLoading, onSubmit } = props;
    const [optionsOpen, setOptionsOpen] = useState(false);
    const id = useId();
    const creditCost = useCreditCalculation({ control: form.control });
    const [ratio, model, style, instructions, prompt, quality, resolution] = useWatch({ control: form.control, name: ['aspectRatio', 'modelVersion', 'style', 'customInstructions', 'videoTitle', 'quality', 'resolution'] });
    const textarea = useRef<HTMLTextAreaElement | null>(null);
    useLayoutEffect(() => {
        const input = textarea.current;
        if (!props.generalImage || !input) return;
        const resize = () => { input.style.height = '0px'; input.style.height = `${Math.max(80, Math.min(input.scrollHeight, 240))}px`; input.style.overflowY = input.scrollHeight > 240 ? 'auto' : 'hidden'; };
        resize();
        let previousWidth = input.clientWidth;
        const observer = new ResizeObserver(() => { if (input.clientWidth !== previousWidth) { previousWidth = input.clientWidth; resize(); } });
        observer.observe(input);
        return () => observer.disconnect();
    }, [prompt, props.generalImage]);
    const imageModel = props.imageCatalog?.models.find(item => item.id === model);
    const selectedQuality = quality && imageModel?.qualityOptions.includes(quality) ? quality : imageModel?.quality;
    const selectedResolution = imageModel && resolution && isSupportedImageResolution(imageModel, resolution) ? resolution : imageModel?.resolution;
    const optionsConfigured = Boolean((ratio && ratio !== (props.generalImage ? '1:1' : '16:9')) || (model && model !== (props.generalImage ? DEFAULT_IMAGE_MODEL_ID : 'V4')) || style || instructions?.trim());
    const busy = isLoading || linkLoading;
    const displayedCost = props.generalImage ? imageModel && getImageCreditCost(imageModel, selectedQuality, selectedResolution) : Number(creditCost);
    const unavailable = props.generalImage && (!imageModel || Boolean(imageModel.unavailableReason) || displayedCost === null);
    const errors = Object.entries(form.formState.errors);
    const copy = props.generalImage ? { label: 'Describe your image', placeholder: 'Describe what you want to see…', rows: 2 } : inputCopy[inputMode];
    return <Form {...form}>
        <form onSubmit={event => {
            if (busy) { event.preventDefault(); return; }
            setOptionsOpen(false);
            void form.handleSubmit(onSubmit, errors => {
                if (['referenceImages', 'referenceSimilarity', 'style', 'customInstructions', 'aspectRatio', 'modelVersion'].some(field => field in errors)) setOptionsOpen(true);
            })(event);
        }} aria-busy={busy}>
            <div className={`${studio.body} ${studio.generationBody}`} data-general-image={props.generalImage || undefined}>
                <FormField control={form.control} name="videoTitle" render={({ field }) => <FormItem>
                    <label htmlFor={`${id}-input`} className="sr-only">{copy.label}</label>
                    {inputMode === 'videoLink'
                        ? <div className={studio.urlInputArea}><FormControl aria-describedby={form.formState.errors.videoTitle ? `${id}-errors` : undefined}><input {...field} id={`${id}-input`} type="url" placeholder={copy.placeholder} className={`${studio.prompt} ${studio.urlInput}`} /></FormControl></div>
                        : <FormControl aria-describedby={form.formState.errors.videoTitle ? `${id}-errors` : undefined}><textarea {...field} ref={node => { field.ref(node); textarea.current = node; }} maxLength={props.generalImage ? 5000 : undefined} id={`${id}-input`} rows={copy.rows} placeholder={copy.placeholder} onKeyDown={event => { if (props.generalImage && !event.nativeEvent.isComposing && event.key === 'Enter' && (event.metaKey || event.ctrlKey)) { event.preventDefault(); if (!busy && !unavailable && prompt?.trim()) event.currentTarget.form?.requestSubmit(); } }} className={`${studio.prompt} ${studio.generatePrompt}`} /></FormControl>}
                </FormItem>} />
                <div className={studio.summarySlot}><GenerationSelectionSummary form={form} generalImage={props.generalImage} /></div>
            </div>
            {errors.length > 0 && <div id={`${id}-errors`} role="alert" className={`${studio.error} ${studio.composerErrors}`}>
                {errors.map(([field, error]) => typeof error?.message === 'string' && <p key={field}>{error.message}</p>)}
            </div>}
            {props.feedback && <div className="px-4 pb-3 sm:px-5">{props.feedback}</div>}
            <div className={`${studio.footer} ${studio.generationFooter} ${props.generalImage ? studio.imageToolbar : ''}`} data-expanded={optionsOpen}>
                <div className={`${studio.tools} ${props.generalImage ? studio.imageToolbarTools : ''}`} role="group" aria-label={props.generalImage ? 'Image controls' : 'Thumbnail controls'}>
                    {!props.generalImage && <TextFieldSection form={form} userPlan={userPlan} compact />}
                    {!props.generalImage && <FaceFieldSection form={form} compact />}
                    {props.generalImage ? <>
                        <ReferenceImageFieldSection form={form} generalImage iconOnly compact disabled={busy} referenceLimit={imageModel?.maxReferences ?? 0} />
                        <ImageAspectRatioPicker value={ratio} onChange={next => form.setValue('aspectRatio', next)} options={imageModel?.aspectRatios || ['1:1']} disabled={busy || !imageModel} providerDefault={imageModel?.supportsAspectRatio === false} />
                        <ImageModelPicker value={model} onChange={props.onModelVersionChange} models={props.imageCatalog?.models || []} disabled={busy} />
                        {imageModel && imageModel.qualityOptions.length > 0 && selectedQuality && <ImageQualityPicker value={selectedQuality} model={imageModel} resolution={selectedResolution} onChange={next => form.setValue('quality', next, { shouldDirty: true, shouldValidate: true })} disabled={busy} />}
                        {imageModel && imageModel.resolutionOptions.length > 0 && selectedResolution && <ImageResolutionPicker value={selectedResolution} model={imageModel} quality={selectedQuality} onChange={next => form.setValue('resolution', next, { shouldDirty: true, shouldValidate: true })} disabled={busy} />}
                    </> : <>
                        <ReferenceImageFieldSection form={form} compact />
                        <button type="button" aria-expanded={optionsOpen} aria-controls={`${id}-options`} data-active={optionsConfigured || undefined} className={studio.toolButton} onClick={() => setOptionsOpen(previous => !previous)}>
                            <Settings2 aria-hidden="true" />Options
                            <ChevronDown className={`!h-3 !w-3 transition-transform ${optionsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                        </button>
                    </>}
                </div>
                <div className={`${studio.generateActions} ${props.generalImage ? studio.imageToolbarActions : ''}`}>
                    {props.generalImage && displayedCost === 0 ? <span id={`${id}-cost`} className={studio.freeBadge}>Free</span> : displayedCost !== null && displayedCost !== undefined ? <CreditCost id={`${id}-cost`} className={studio.actionCost} count={displayedCost} /> : <span id={`${id}-cost`} className="text-xs text-white/40">Unavailable</span>}
                    <button type="submit" disabled={busy || unavailable} onClick={() => setOptionsOpen(false)} className={`${studio.primaryAction} ${studio.iconAction}`}
                        aria-label={linkLoading ? 'Reading video information' : isLoading ? props.generalImage ? 'Generating image' : 'Generating thumbnail' : props.generalImage ? 'Generate image' : 'Generate thumbnail'}
                        aria-describedby={`${id}-cost`}
                        title={`${linkLoading ? 'Reading video…' : isLoading ? 'Generating…' : props.generalImage ? 'Generate image' : 'Generate thumbnail'} · ${displayedCost === 0 && props.generalImage ? 'Free' : `${displayedCost ?? '—'} credits`}`}>
                        {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ArrowUp aria-hidden="true" />}
                    </button>
                </div>
            </div>
            {!props.generalImage && <div id={`${id}-options`} hidden={!optionsOpen} className={studio.expandedOptions} role="region" aria-label="Generation options">
                {optionsOpen && <GenerationOptions generalImage={props.generalImage} form={form} userPlan={userPlan} onModelVersionChange={props.onModelVersionChange} />}
            </div>}
        </form>
    </Form>;
}
