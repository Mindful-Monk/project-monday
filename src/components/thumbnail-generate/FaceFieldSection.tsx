'use client';
import React, { useState, useCallback, useRef } from 'react';
import Image from 'next/image';
import { UpgradePopup } from '@/components/UpgradePopup';
import { AlertCircle, Plus, Upload, UploadCloud, User, X } from 'lucide-react';
import { type UseFormReturn, useWatch } from 'react-hook-form';
import { useSession } from 'next-auth/react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { FormField, FormItem, FormMessage } from '@/components/ui/form';
import { useImageDrop } from '@/hooks/useImageDrop';
import type { FormData } from '@/lib/api/thumbnailGenerateApi';
import studio from './StudioComposer.module.css';
import UploadLibraryButton from '@/components/uploads/UploadLibraryButton';
import PersonaPanel from '@/components/uploads/PersonaPanel';
import { rememberUpload, forgetUpload } from '@/lib/api/uploads';

interface FaceFieldSectionProps { compact?: boolean; form: UseFormReturn<FormData>; }
const PERSON_OPTIONS = [
    { value: 'auto', label: 'Auto', description: 'Let AI decide whether a person fits your concept.' },
    { value: 'yes', label: 'With person', description: 'Include a person. Add photos below to use your face.' },
    { value: 'no', label: 'No person', description: 'Focus on scenery and objects without people.' },
] as const;
const VALID_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
/** Must match the server's plan limits. */
const PLAN_FACE_LIMITS: Record<string, number> = { Free: 1, Basic: 1, Plus: 3, Pro: 5 };

export const FaceFieldSection: React.FC<FaceFieldSectionProps> = ({ form, compact = false }) => {
    const { data: session } = useSession();
    const plan = session?.user?.subscriptionPlan || 'Free';
    const maxImages = PLAN_FACE_LIMITS[plan] ?? 1;
    const faceImages = useWatch({ control: form.control, name: 'faceImages' }) ?? [];
    const includePerson = useWatch({ control: form.control, name: 'includePerson' }) ?? 'auto';
    const [open, setOpen] = useState(false);
    const [showUpgrade, setShowUpgrade] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    const [uploadErrors, setUploadErrors] = useState<string[]>([]);
    const fileInput = useRef<HTMLInputElement>(null);
    const personOff = includePerson === 'no';
    const canUploadMore = faceImages.length < maxImages;
    const selection = PERSON_OPTIONS.find(option => option.value === includePerson) ?? PERSON_OPTIONS[0];
    const configured = includePerson !== 'auto' || faceImages.length > 0;
    const chipLabel = faceImages.length ? `${faceImages.length} Face${faceImages.length === 1 ? '' : 's'}` : includePerson === 'auto' ? 'Face' : personOff ? 'Person: No' : 'Person: Yes';
    const setFaceImages = useCallback((update: (previous: string[]) => string[]) => {
        form.setValue('faceImages', update(form.getValues('faceImages') ?? []).slice(0, maxImages), { shouldValidate: true });
    }, [form, maxImages]);
    const processFiles = useCallback((files: File[]) => {
        if (personOff) return;
        const available = Math.max(0, maxImages - (form.getValues('faceImages') ?? []).length);
        const errors: string[] = [];
        files.slice(0, available).forEach(file => {
            if (!VALID_TYPES.includes(file.type)) { errors.push(`${file.name} — choose a JPG, PNG or WebP image.`); return; }
            if (file.size > MAX_FILE_SIZE_BYTES) { errors.push(`${file.name} — must be under 10 MB.`); return; }
            const reader = new FileReader();
            reader.onload = () => { const image = reader.result; if (typeof image !== 'string') return; setFaceImages(previous => [...previous, image]);
                if (session?.user?.id) void rememberUpload(image, file, session.user.id).then(asset => { setFaceImages(previous => previous.map(value => value === image ? asset.url : value)); forgetUpload(image); }).catch(error => setUploadErrors(previous => [...previous, error.message]));
            };
            reader.onerror = () => setUploadErrors(previous => [...previous, `${file.name} — could not read this photo. Try again.`]);
            reader.readAsDataURL(file);
        });
        setUploadErrors(errors);
    }, [personOff, maxImages, form, setFaceImages, session?.user?.id]);
    const drop = useImageDrop({ onFiles: processFiles, disabled: personOff || !canUploadMore, mode: 'face', enabled: open });
    return <><Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
            <button ref={trigger} type="button" data-active={configured || undefined} className={studio.toolButton} title="Face photos — add your face to the thumbnail" aria-label={`Face: ${faceImages.length ? `${faceImages.length} photos selected` : selection.label}`}>
                <User aria-hidden="true" /><span>{compact ? 'Face' : chipLabel}</span>
            </button>
        </PopoverTrigger>
        <PopoverContent className={`${studio.controlPopover} ${studio.facePopover}`} align="start" sideOffset={9} collisionPadding={12} aria-label="Face and person settings" {...drop.handlers}
            onEscapeKeyDown={event => { if ((event.target as HTMLElement).closest?.('[data-persona-editor]')) event.preventDefault(); }}
            onInteractOutside={event => { if ((event.target as HTMLElement).closest?.('[role="dialog"], [data-persona-manager]')) event.preventDefault(); }}>
            {drop.hovering && <div role="status" className={studio.referenceDropOverlay}><UploadCloud className="h-6 w-6" aria-hidden="true" /><span>{personOff ? 'Choose Auto or With person to add photos' : canUploadMore ? 'Drop to add face photos' : 'Remove a photo to add another'}</span></div>}
            <div className={studio.controlHeader}><h3>Face & person</h3><p>Choose who appears in your thumbnail.</p></div>
            <div className={studio.controlSection}>
                <FormField control={form.control} name="includePerson" render={({ field }) => <FormItem>
                    <div role="group" aria-label="Include person" className={studio.controlChoices}>{PERSON_OPTIONS.map(option => <button key={option.value} type="button" aria-pressed={(field.value ?? 'auto') === option.value} title={option.description} onClick={() => field.onChange(option.value)}>{option.label}</button>)}</div>
                    <p className={studio.controlHint}>{selection.description}</p><FormMessage />
                </FormItem>} />
            </div>
            <div className={`${studio.controlSection} ${studio.controlDivider}`}>
                <PersonaPanel compact maxPhotos={maxImages} selectedUrls={faceImages} disabled={personOff}
                    heading={<div className={studio.faceLabel}><span>Face photos <small>Optional</small></span><span className={studio.faceCount} aria-label={`${faceImages.length} of ${maxImages} photos selected`}>{faceImages.length}/{maxImages}</span></div>}
                    onDeselect={() => form.setValue('faceImages', [], { shouldValidate: true })}
                    onSelect={persona => { form.setValue('faceImages', persona.images.slice(0, maxImages).map(image => image.url), { shouldValidate: true }); form.setValue('includePerson', 'yes', { shouldValidate: true }); }}>
                    <div>
                        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple={maxImages > 1} disabled={personOff || !canUploadMore} aria-label="Upload face photos" className="hidden" onChange={event => { if (event.target.files) processFiles(Array.from(event.target.files)); event.target.value = ''; }} />
                        <div className={studio.facePhotoArea} data-inactive={personOff || undefined}>
                            {faceImages.length > 0 ? <div className={studio.faceGrid}>
                                {faceImages.map((src, index) => <div key={`${index}-${src.slice(-24)}`} className={studio.facePreview}>
                                    <Image src={src} alt={`Face photo ${index + 1}`} fill sizes="80px" className="object-cover" />
                                    <button type="button" className={studio.referenceRemove} aria-label={`Remove photo ${index + 1}`} onClick={() => setFaceImages(previous => previous.filter((_, i) => i !== index))}><X className="h-3 w-3" aria-hidden="true" /></button>
                                </div>)}
                            </div> : <div className={studio.faceEmpty}>
                                <span className={studio.faceUploadIcon}><User size={18} aria-hidden="true" /></span>
                                <div><strong>Use your own face</strong><p>Drop clear photos of the same person.</p></div>
                            </div>}
                            <div className={studio.faceSources}>
                                <button type="button" disabled={personOff || !canUploadMore} className={studio.faceUploadButton} onClick={() => fileInput.current?.click()}>
                                    {faceImages.length ? <Plus size={14} aria-hidden="true" /> : <Upload size={14} aria-hidden="true" />}{faceImages.length ? 'Add photos' : 'Upload photos'}
                                </button>
                                <UploadLibraryButton className={studio.faceLibraryButton} disabled={personOff} limit={maxImages - faceImages.length} onSelect={images => setFaceImages(previous => [...new Set([...previous, ...images.map(image => image.url)])])} />
                            </div>
                        </div>
                        <p className={studio.faceMeta}>{personOff ? faceImages.length ? 'Photos stay saved. Switch back to include a person.' : 'Choose Auto or With person to add photos.' : 'JPG, PNG or WebP · 10 MB max per photo'}</p>
                        {uploadErrors.length > 0 && <div role="alert" className={studio.referenceErrors}>{uploadErrors.map((error, index) => <p key={index}><AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{error}</p>)}</div>}
                    </div>
                </PersonaPanel>
                {!personOff && !canUploadMore && plan !== 'Pro' && <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2.5"><p className="text-[11px] leading-relaxed text-white/50">{plan === 'Plus' ? 'Use up to 5 face photos with Pro.' : 'Need more views? Plus supports 3 photos; Pro supports 5.'}</p><button type="button" onClick={() => { setOpen(false); setShowUpgrade(true); }} className="shrink-0 rounded-md px-2 py-1.5 text-[11px] font-medium text-pink-300 hover:bg-pink-400/10 focus-visible:outline-2 focus-visible:outline-pink-400">View plans</button></div>}
            </div>
        </PopoverContent>
    </Popover><UpgradePopup isOpen={showUpgrade} onClose={() => setShowUpgrade(false)} feature="face-photos" restoreFocus={() => trigger.current?.focus()} /></>;
};
