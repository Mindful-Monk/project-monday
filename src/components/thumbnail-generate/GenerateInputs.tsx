'use client';
import { useId, useState, type ReactNode } from 'react';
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

const GenerationOptions = dynamic(() => import('./GenerationOptions'), {
    loading: () => <LoadingSkeleton variant="options" label="Loading options…" />,
});
interface Props {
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
    const [ratio, model, style, instructions] = useWatch({ control: form.control, name: ['aspectRatio', 'modelVersion', 'style', 'customInstructions'] });
    const optionsConfigured = Boolean((ratio && ratio !== '16:9') || (model && model !== 'V4') || style || instructions?.trim());
    const busy = isLoading || linkLoading;
    const errors = Object.entries(form.formState.errors);
    const copy = inputCopy[inputMode];
    return <Form {...form}>
        <form onSubmit={event => {
            if (busy) { event.preventDefault(); return; }
            setOptionsOpen(false);
            void form.handleSubmit(onSubmit, errors => {
                if (['referenceImages', 'referenceSimilarity', 'style', 'customInstructions', 'aspectRatio', 'modelVersion'].some(field => field in errors)) setOptionsOpen(true);
            })(event);
        }} aria-busy={busy}>
            <div className={`${studio.body} ${studio.generationBody}`}>
                <FormField control={form.control} name="videoTitle" render={({ field }) => <FormItem>
                    <label htmlFor={`${id}-input`} className="sr-only">{copy.label}</label>
                    {inputMode === 'videoLink'
                        ? <div className={studio.urlInputArea}><FormControl aria-describedby={form.formState.errors.videoTitle ? `${id}-errors` : undefined}><input {...field} id={`${id}-input`} type="url" placeholder={copy.placeholder} className={`${studio.prompt} ${studio.urlInput}`} /></FormControl></div>
                        : <FormControl aria-describedby={form.formState.errors.videoTitle ? `${id}-errors` : undefined}><textarea {...field} id={`${id}-input`} rows={copy.rows} placeholder={copy.placeholder} className={`${studio.prompt} ${studio.generatePrompt}`} /></FormControl>}
                </FormItem>} />
                <div className={studio.summarySlot}><GenerationSelectionSummary form={form} /></div>
            </div>
            {errors.length > 0 && <div id={`${id}-errors`} role="alert" className={`${studio.error} ${studio.composerErrors}`}>
                {errors.map(([field, error]) => typeof error?.message === 'string' && <p key={field}>{error.message}</p>)}
            </div>}
            {props.feedback && <div className="px-4 pb-3 sm:px-5">{props.feedback}</div>}
            <div className={`${studio.footer} ${studio.generationFooter}`} data-expanded={optionsOpen}>
                <div className={studio.tools} role="group" aria-label="Thumbnail controls">
                    <TextFieldSection form={form} userPlan={userPlan} compact />
                    <FaceFieldSection form={form} compact />
                    <ReferenceImageFieldSection form={form} compact />
                    <button type="button" aria-expanded={optionsOpen} aria-controls={`${id}-options`} data-active={optionsConfigured || undefined} className={studio.toolButton} onClick={() => setOptionsOpen(previous => !previous)}>
                        <Settings2 aria-hidden="true" />Options
                        <ChevronDown className={`!h-3 !w-3 transition-transform ${optionsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                </div>
                <div className={studio.generateActions}>
                    <CreditCost id={`${id}-cost`} className={studio.actionCost} count={creditCost} />
                    <button type="submit" disabled={busy} onClick={() => setOptionsOpen(false)} className={`${studio.primaryAction} ${studio.iconAction}`}
                        aria-label={linkLoading ? 'Reading video information' : isLoading ? 'Generating thumbnail' : 'Generate thumbnail'}
                        aria-describedby={`${id}-cost`}
                        title={`${linkLoading ? 'Reading video…' : isLoading ? 'Generating…' : 'Generate thumbnail'} · ${creditCost} ${creditCost === '1' ? 'credit' : 'credits'}`}>
                        {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ArrowUp aria-hidden="true" />}
                    </button>
                </div>
            </div>
            <div id={`${id}-options`} hidden={!optionsOpen} className={studio.expandedOptions} role="region" aria-label="Generation options">
                {optionsOpen && <GenerationOptions form={form} userPlan={userPlan} onModelVersionChange={props.onModelVersionChange} />}
            </div>
        </form>
    </Form>;
}
