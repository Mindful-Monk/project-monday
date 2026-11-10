'use client';
import { useId, useRef, useState } from 'react';
import { UpgradePopup } from '@/components/UpgradePopup';
import type { UpgradeFeature } from '@/lib/upgradeFeatures';
import type { UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import type { FormData } from '@/lib/api/thumbnailGenerateApi';
import { StyleFieldSection } from './OtherFieldSections';
import StudioSelect from './StudioSelect';
import studio from './StudioComposer.module.css';
import { getImageModelPriceLabel, IMAGE_MODELS } from '@/lib/imageModels';
interface Props {
    generalImage?: boolean;
    form: UseFormReturn<FormData>;
    userPlan?: string;
    onModelVersionChange: (model: string) => void;
}
export default function GenerationOptions({ form, userPlan, onModelVersionChange, generalImage }: Props) {
    const id = useId();
    const [upgrade, setUpgrade] = useState<UpgradeFeature | null>(null);
    const ratioTrigger = useRef<HTMLButtonElement>(null), modelTrigger = useRef<HTMLButtonElement>(null);
    const ratioLocked = !generalImage && (!userPlan || ['Free', 'Basic'].includes(userPlan));
    const modelLocked = !userPlan || userPlan === 'Free';
    return <div className="grid gap-3.5 px-4 pb-4 pt-3.5 sm:px-5">
        <FormField control={form.control} name="customInstructions" render={({ field }) => <FormItem className="gap-2">
            <div className="flex items-center justify-between gap-3">
                <label htmlFor={`${id}-instructions`} className="flex items-center gap-2 text-xs font-medium text-white/80">Instructions <span className="text-[10px] font-normal text-white/35">Optional</span></label>
                <span className="text-[10px] tabular-nums text-white/30" aria-hidden="true">{(field.value ?? '').length}/1000</span>
            </div>
            <FormControl id={`${id}-instructions`}><textarea {...field} value={field.value ?? ''} id={`${id}-instructions`} rows={2} maxLength={1000} placeholder="e.g. Warm lighting, bold red accents, subject on the right…" className="block min-h-[72px] max-h-40 w-full resize-y rounded-[10px] border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 text-[14px] leading-relaxed text-white/85 outline-none placeholder:text-white/30 focus-visible:border-pink-400/40 focus-visible:ring-2 focus-visible:ring-pink-400/10" /></FormControl><FormMessage />
        </FormItem>} />
        <div className={studio.settingsRow} data-general-image={generalImage || undefined}>
            {!generalImage && <div className="grid min-w-0 content-start gap-1.5">
                <label htmlFor={`${id}-style`} className="text-[11px] text-white/50">Style</label>
                <StyleFieldSection form={form} userPlan={userPlan} presentation="settings" triggerId={`${id}-style`} />
            </div>}
            <FormField control={form.control} name="aspectRatio" render={({ field }) => <FormItem className="min-w-0 gap-1.5">
                <label htmlFor={`${id}-ratio`} className="text-[11px] text-white/50">Aspect ratio</label>
                <FormControl id={`${id}-ratio`}><StudioSelect variant="settings" id={`${id}-ratio`} name={field.name} ref={node => { ratioTrigger.current = node; field.ref?.(node); }} onBlur={field.onBlur} value={field.value} onValueChange={field.onChange} onLockedSelect={() => setUpgrade('formats')} options={[
                    { value: '16:9', label: generalImage ? '16:9 · Landscape' : '16:9 · YouTube', description: generalImage ? 'Wide images and scenes' : 'Landscape thumbnails' },
                    { value: '1:1', label: '1:1 · Square', description: 'Square posts and artwork', locked: ratioLocked, planLabel: 'Plus' },
                    { value: '9:16', label: generalImage ? '9:16 · Portrait' : '9:16 · Shorts', description: 'Portrait videos and stories', locked: ratioLocked, planLabel: 'Plus' },
                ]} /></FormControl><FormMessage />
            </FormItem>} />
            <FormField control={form.control} name="modelVersion" render={({ field }) => <FormItem className="min-w-0 gap-1.5">
                <label htmlFor={`${id}-model`} className="text-[11px] text-white/50">AI model</label>
                <FormControl id={`${id}-model`}><StudioSelect variant="settings" id={`${id}-model`} name={field.name} ref={node => { modelTrigger.current = node; field.ref?.(node); }} onBlur={field.onBlur} value={field.value} onLockedSelect={() => setUpgrade('models')} onValueChange={next => { field.onChange(next); onModelVersionChange(next); }} options={generalImage ? IMAGE_MODELS.map(model => ({ value: model.id, label: model.name, description: `${getImageModelPriceLabel(model)} · ${model.description}` })) : [
                    { value: 'V4', label: 'V4', description: 'Recommended · highest quality' },
                    { value: 'V4_mini', label: 'V4 Mini', description: 'Faster · fewer credits', locked: modelLocked, planLabel: 'Paid' },
                    { value: 'V3', label: 'V3', description: 'Previous-generation model', locked: modelLocked, planLabel: 'Paid' },
                ]} /></FormControl><FormMessage />
            </FormItem>} />
        </div>
        <UpgradePopup isOpen={upgrade !== null} onClose={() => setUpgrade(null)} feature={upgrade || 'formats'} restoreFocus={() => { (upgrade === 'models' ? modelTrigger : ratioTrigger).current?.focus(); }} />
    </div>;
}
