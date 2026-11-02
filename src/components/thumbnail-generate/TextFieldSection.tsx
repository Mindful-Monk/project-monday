import React, { useId } from 'react';
import { Type } from 'lucide-react';
import { type UseFormReturn, useWatch } from 'react-hook-form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import type { FormData } from '@/lib/api/thumbnailGenerateApi';
import studio from './StudioComposer.module.css';

interface TextFieldSectionProps {
    compact?: boolean;
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}
const TEXT_OPTIONS = [
    { value: 'auto', label: 'Auto', description: 'Let AI choose when text helps the thumbnail.' },
    { value: 'yes', label: 'Add text', description: 'Include a headline. Add your wording below or let AI write it.' },
    { value: 'no', label: 'No text', description: 'Keep the thumbnail free of text.' },
] as const;

export const TextFieldSection: React.FC<TextFieldSectionProps> = ({ form, compact = false }) => {
    const includeText = useWatch({ control: form.control, name: 'includeText' }) ?? 'auto';
    const text = useWatch({ control: form.control, name: 'textOnThumbnail' }) ?? '';
    const id = useId();
    const textOff = includeText === 'no';
    const configured = includeText !== 'auto' || Boolean(text.trim());
    const selection = TEXT_OPTIONS.find(option => option.value === includeText) ?? TEXT_OPTIONS[0];
    const chipLabel = text.trim() ? `“${text.trim().slice(0, 12)}${text.trim().length > 12 ? '…' : ''}”` : includeText === 'yes' ? 'Text: On' : textOff ? 'Text: Off' : 'Text';
    return <>
        <Popover>
            <PopoverTrigger asChild>
                <button type="button" data-active={configured || undefined} className={studio.toolButton} aria-label={`Text: ${selection.label}`} title="Text on thumbnail">
                    <Type aria-hidden="true" /><span>{compact ? 'Text' : chipLabel}</span>
                </button>
            </PopoverTrigger>
            <PopoverContent className={studio.controlPopover} align="start" sideOffset={9} collisionPadding={12} aria-label="Text on thumbnail">
                <div className={studio.controlHeader}><h3>Text on thumbnail</h3><p>Give your thumbnail a clear headline.</p></div>
                <div className={studio.controlSection}>
                    <FormField control={form.control} name="includeText" render={({ field }) => <FormItem>
                        <div className={studio.controlChoices} role="group" aria-label="Include text">
                            {TEXT_OPTIONS.map(option => <button key={option.value} type="button" aria-pressed={(field.value ?? 'auto') === option.value} title={option.description} onClick={() => field.onChange(option.value)}>{option.label}</button>)}
                        </div>
                        <p className={studio.controlHint}>{selection.description}</p><FormMessage />
                    </FormItem>} />
                </div>
                <div className={`${studio.controlSection} ${studio.controlDivider}`}>
                    <FormField control={form.control} name="textOnThumbnail" render={({ field }) => <FormItem>
                        <div className={studio.controlLabelRow}><label htmlFor={`${id}-text`}>Your wording <span>· optional</span></label><span aria-hidden="true">{text.length}/70</span></div>
                        <FormControl id={`${id}-text`}><input {...field} value={field.value ?? ''} id={`${id}-text`} maxLength={70} autoComplete="off" placeholder="e.g. I TRIED IT FOR 30 DAYS" disabled={textOff} className={studio.controlInput} aria-describedby={`${id}-help`} /></FormControl>
                        <p id={`${id}-help`} className={studio.controlHint}>{textOff ? text.trim() ? 'Your wording is saved. Choose Auto or Add text to use it.' : 'Choose Auto or Add text to set your own wording.' : 'Keep it short. Leave blank for AI wording.'}</p>
                        <FormMessage />
                    </FormItem>} />
                </div>
            </PopoverContent>
        </Popover>
    </>;
};
