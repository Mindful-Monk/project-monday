'use client';
import studio from './StudioComposer.module.css';
import React, { useState, useCallback, useRef, useId } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ImagePlus, Loader2, Upload, UploadCloud, X, AlertCircle, Lock, PictureInPicture2, ChevronDown, Plus } from 'lucide-react';
import { type UseFormReturn, useWatch } from 'react-hook-form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { FormData } from '@/lib/api/thumbnailGenerateApi';
import { useSession } from 'next-auth/react';
import ReferenceUpgradePreview from '@/components/ReferenceUpgradePreview';
import { useProjectNavigation } from '@/context/ProjectNavigationContext';
import UploadLibraryButton from '@/components/uploads/UploadLibraryButton';
import { rememberUpload, forgetUpload } from '@/lib/api/uploads';
import { IMAGE_REFERENCE_LIMIT } from '@/lib/imageModels';

const referenceUi = {
    popover: 'relative z-[60] max-h-[min(600px,var(--radix-popover-content-available-height,600px))] overflow-y-auto rounded-2xl border border-white/10 bg-[#121214] p-0 text-white shadow-2xl',
    header: 'flex items-start justify-between gap-3 px-4 pt-4',
    quota: 'inline-flex shrink-0 items-center gap-1 rounded-md border border-white/[0.08] px-1.5 py-0.5 text-[10px] tabular-nums text-white/50',
    upload: 'grid gap-2 px-4 pb-4 pt-3',
    photoArea: 'grid gap-3 rounded-xl border border-dashed border-white/[0.13] bg-white/[0.02] p-3.5',
    icon: 'inline-flex size-[34px] shrink-0 items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.03] text-white/60',
    grid: 'grid grid-cols-3 gap-2',
    preview: 'relative aspect-[4/3] min-w-0 overflow-hidden rounded-lg border border-white/10 bg-white/[0.03]',
    remove: 'absolute right-1 top-1 inline-flex size-5 items-center justify-center rounded-full border border-white/15 bg-black/75 text-white/80 hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400',
    uploadButton: 'inline-flex min-h-8 items-center justify-center gap-1.5 rounded-[10px] border border-white/10 bg-[#ededee] px-2.5 py-[7px] text-xs font-medium leading-[1.4] text-[#19191c] hover:bg-white disabled:cursor-default disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400',
    similarity: 'grid gap-2 border-t border-white/[0.06] px-4 py-3.5',
    range: 'relative z-10 block h-6 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:-mt-[5px] [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#121214] [&::-webkit-slider-thumb]:bg-white [&::-moz-range-track]:h-1 [&::-moz-range-track]:bg-transparent [&::-moz-range-progress]:bg-transparent [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#121214] [&::-moz-range-thumb]:bg-white',
    hint: 'text-[11px] leading-relaxed text-white/45',
};

const VALID_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

/** Reference image limit per plan — must match server. */
const PLAN_REF_LIMITS: Record<string, number> = { Free: 0, Basic: 0, Plus: 1, Pro: 3 };
const SIMILARITY_LEVELS = [
    { level: 1, pct: '20%', label: 'Just the vibe', description: 'Borrow the mood. Let the AI explore a fresh layout.' },
    { level: 2, pct: '40%', label: 'Style inspired', description: 'Borrow colors and visual style, with room for a new composition.' },
    { level: 3, pct: '60%', label: 'Noticeably similar', description: 'Follow the overall layout and colors with your own content.' },
    { level: 4, pct: '80%', label: 'Very close', description: 'Stay close to the layout, text placement and visual style.' },
    { level: 5, pct: '100%', label: 'Exact style', description: 'Follow the reference closely, replacing its subject and text with yours.' },
] as const;

interface ReferenceImageFieldSectionProps {
    iconOnly?: boolean;
    disabled?: boolean;
    referenceLimit?: number;
    generalImage?: boolean;
    compact?: boolean;
    presentation?: 'chip' | 'panel';
    form: UseFormReturn<FormData>;
}

export const ReferenceImageFieldSection: React.FC<ReferenceImageFieldSectionProps> = ({ form, compact = false, presentation = 'chip', generalImage, iconOnly, disabled, referenceLimit }) => {
    const { data: session } = useSession();
    const { navigate, save } = useProjectNavigation();
    const plan = session?.user?.subscriptionPlan || 'Free';
    const maxImages = generalImage ? referenceLimit ?? IMAGE_REFERENCE_LIMIT : PLAN_REF_LIMITS[plan] ?? 0;
    const hasAccess = maxImages > 0;
    const refImages = useWatch({ control: form.control, name: 'referenceImages' }) ?? [];
    const similarity = useWatch({ control: form.control, name: 'referenceSimilarity' }) ?? 3;
    const currentLevel = SIMILARITY_LEVELS[similarity - 1] ?? SIMILARITY_LEVELS[2];
    const setRefImages = useCallback((update: (previous: string[]) => string[]) => {
        const next = update(form.getValues('referenceImages') ?? []).slice(0, maxImages);
        form.setValue('referenceImages', next, { shouldValidate: true });
    }, [form, maxImages]);
    const [isDragOver, setIsDragOver] = useState(false);
    const [uploadErrors, setUploadErrors] = useState<string[]>([]);
    const [open, setOpen] = useState(false);
    const [openingPlans, setOpeningPlans] = useState(false);
    const [planError, setPlanError] = useState('');
    const planRequest = useRef(false);
    const dragCounter = useRef(0);
    const fileInput = useRef<HTMLInputElement>(null);
    const id = useId();
    const canUploadMore = hasAccess && refImages.length < maxImages;
    const isActive = refImages.length > 0;
    const chipLabel = isActive ? `${refImages.length} Ref${refImages.length > 1 ? 's' : ''}${generalImage ? '' : ` · ${currentLevel.pct}`}` : 'Reference';

    const viewPlans = async (event: React.MouseEvent<HTMLAnchorElement>) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (planRequest.current) return;
        planRequest.current = true; setOpeningPlans(true); setPlanError('');
        try { await navigate('/pricing#pricing-plans', { scroll: true }); setOpen(false); }
        catch (error) { setPlanError(error instanceof Error ? error.message : 'Couldn’t save your draft. Please try again.'); }
        finally { planRequest.current = false; setOpeningPlans(false); }
    };
    const plansLink = <Link href="/pricing#pricing-plans" onClick={event => { void viewPlans(event); }} aria-disabled={openingPlans || undefined} aria-busy={openingPlans}
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 ${hasAccess ? 'min-h-9 px-2 text-[11px] text-pink-300 hover:bg-pink-400/10' : 'min-h-11 w-full bg-[#ff2d87] px-4 text-sm text-white hover:bg-[#f74b98]'} ${openingPlans ? 'pointer-events-none opacity-60' : ''}`}>
        {openingPlans ? <><Loader2 size={14} className="animate-spin" aria-hidden="true" />{save.current ? 'Saving draft…' : 'Opening plans…'}</> : <>View plans<ArrowRight size={14} aria-hidden="true" /></>}
    </Link>;

    const processFiles = useCallback((files: File[]) => {
        if (!hasAccess) return;
        const errors: string[] = [];
        const available = Math.max(0, maxImages - (form.getValues('referenceImages') ?? []).length);
        files.slice(0, available).forEach(file => {
            if (!VALID_TYPES.includes(file.type)) {
                errors.push(`${file.name} — only JPG, PNG and WebP are supported.`);
                return;
            }
            if (file.size > MAX_FILE_SIZE_BYTES) {
                errors.push(`${file.name} — must be under ${MAX_FILE_SIZE_MB}MB.`);
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                const image = reader.result;
                if (typeof image !== 'string') return;
                setRefImages(previous => [...previous, image]);
                if (session?.user?.id) void rememberUpload(image, file, session.user.id).then(asset => { setRefImages(previous => previous.map(value => value === image ? asset.url : value)); forgetUpload(image); }).catch(error => setUploadErrors(previous => [...previous, error.message]));
            };
            reader.onerror = () => setUploadErrors(previous => [...previous, `${file.name} — could not read this image. Try again.`]);
            reader.readAsDataURL(file);
        });
        setUploadErrors(errors);
    }, [hasAccess, maxImages, form, setRefImages, session?.user?.id]);

    const handleDragEnter = (event: React.DragEvent) => {
        event.preventDefault(); event.stopPropagation();
        if (!canUploadMore || !event.dataTransfer.types.includes('Files')) return;
        dragCounter.current++;
        setIsDragOver(true);
    };
    const handleDragLeave = (event: React.DragEvent) => {
        event.preventDefault(); event.stopPropagation();
        dragCounter.current = Math.max(0, dragCounter.current - 1);
        if (!dragCounter.current) setIsDragOver(false);
    };
    const handleDrop = (event: React.DragEvent) => {
        event.preventDefault(); event.stopPropagation();
        setIsDragOver(false);
        dragCounter.current = 0;
        if (canUploadMore) processFiles(Array.from(event.dataTransfer.files));
    };

    return <Popover open={open} onOpenChange={value => { if (planRequest.current) return; setOpen(value); if (value) setPlanError(''); dragCounter.current = 0; setIsDragOver(false); }}>
            <PopoverTrigger asChild>
                <button type="button" disabled={disabled || generalImage && maxImages === 0} title={generalImage ? maxImages === 0 ? 'This model does not accept attached images' : 'Attach images' : hasAccess ? 'Reference images — guide the layout and visual style' : 'Reference images · available on Plus and Pro'}
                    aria-label={iconOnly ? 'Attach images' : isActive ? `Reference: ${refImages.length} selected${generalImage ? '' : `, ${currentLevel.pct} similarity`}` : 'Reference images'}
                    data-active={iconOnly ? undefined : isActive || undefined}
                    className={compact ? studio.toolButton : presentation === 'panel' ? studio.optionTile : studio.toolButton}>
                    {iconOnly ? <Plus aria-hidden="true" /> : <PictureInPicture2 className={presentation === 'panel' && !compact ? studio.optionTileIcon : 'h-3.5 w-3.5 shrink-0'} aria-hidden="true" />}
                    {!iconOnly && (presentation === 'panel' && !compact ? <>
                        <span className={studio.optionTileCopy}><span className={studio.optionTileTitle}>Reference</span><span className={studio.optionTileDescription}>{isActive ? chipLabel : 'Guide the layout and composition'}</span></span>
                        {hasAccess ? <ChevronDown className={studio.optionTileChevron} aria-hidden="true" /> : <Lock className={studio.optionTileChevron} aria-hidden="true" />}
                    </> : <>
                        <span>{compact ? 'Reference' : chipLabel}</span>
                        {compact && isActive && <span className={studio.toolCount}>{refImages.length}</span>}
                        {!hasAccess && <span className="inline-flex items-center gap-1 rounded bg-pink-400/10 px-1.5 py-0.5 text-[10px] font-medium text-pink-300"><Lock size={9} aria-hidden="true" />Plus</span>}
                    </>)}
                </button>
            </PopoverTrigger>
            <PopoverContent className={`${referenceUi.popover} ${hasAccess ? 'w-[min(360px,calc(100vw-24px))]' : 'w-[min(400px,calc(100vw-24px))]'}`} align="start" sideOffset={9} collisionPadding={12}
                aria-label="Reference images"
                onInteractOutside={event => { if ((event.target as HTMLElement).closest?.('[role="dialog"]')) event.preventDefault(); }}
                onDragEnter={handleDragEnter} onDragLeave={handleDragLeave}
                onDragOver={event => { event.preventDefault(); event.stopPropagation(); }} onDrop={handleDrop}>
                {isDragOver && canUploadMore && <div className={studio.referenceDropOverlay}>
                    <UploadCloud className="h-6 w-6" aria-hidden="true" /><span>Drop to add a reference</span>
                </div>}
                {hasAccess && <div className={referenceUi.header}>
                    <div><h3 className="text-[13px] font-medium tracking-tight">Reference images</h3><p className="mt-1 text-[11px] leading-relaxed text-white/45">Guide the look of your {generalImage ? 'image' : 'thumbnail'}.</p></div>
                    <span className={referenceUi.quota}>{hasAccess ? `${refImages.length}/${maxImages}` : <><Lock size={11} aria-hidden="true" />Plus+</>}</span>
                </div>}
                {hasAccess ? <>
                    <div className={referenceUi.upload}>
                        <input ref={fileInput} type="file" multiple={maxImages > 1} accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Upload reference images" disabled={!canUploadMore}
                            onChange={event => { if (event.target.files) processFiles(Array.from(event.target.files)); event.target.value = ''; }} />
                        <div className={referenceUi.photoArea}>
                            {isActive ? <div className={referenceUi.grid}>
                                {refImages.map((src, index) => <div key={`${index}-${src.slice(-24)}`} className={referenceUi.preview} style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden' }}>
                                    <Image src={src} alt={`Reference image ${index + 1}`} fill sizes="96px" className="object-cover" />
                                    <button type="button" aria-label={`Remove reference image ${index + 1}`} className={referenceUi.remove}
                                        onClick={() => setRefImages(previous => previous.filter((_, i) => i !== index))}><X size={12} aria-hidden="true" /></button>
                                </div>)}
                            </div> : <div className="flex items-center gap-2.5">
                                <span className={referenceUi.icon}><PictureInPicture2 size={18} aria-hidden="true" /></span>
                                <div><strong className="block text-xs font-medium text-white/85">Add a visual reference</strong><p className="mt-1 text-[11px] leading-relaxed text-white/45">Drop a thumbnail to guide the style.</p></div>
                            </div>}
                            <div className="flex flex-wrap items-center gap-2">
                                <button type="button" disabled={!canUploadMore} className={referenceUi.uploadButton} aria-label={isActive && canUploadMore ? 'Add reference image' : 'Upload reference image'} onClick={() => fileInput.current?.click()}>
                                    {isActive ? <ImagePlus size={14} aria-hidden="true" /> : <Upload size={14} aria-hidden="true" />}{isActive ? 'Add images' : 'Upload image'}
                                </button>
                                <UploadLibraryButton limit={maxImages - refImages.length} onSelect={images => setRefImages(previous => [...new Set([...previous, ...images.map(image => image.url)])])} />
                            </div>
                        </div>
                        <p className="text-[10px] leading-relaxed text-white/40">{!canUploadMore ? 'Limit reached · remove an image to add another.' : `JPG, PNG or WebP · ${MAX_FILE_SIZE_MB} MB max per image`}</p>
                        {uploadErrors.length > 0 && <div role="alert" className={studio.referenceErrors}>{uploadErrors.map((error, index) => <p key={index}><AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{error}</p>)}</div>}
                    </div>
                    {!generalImage && <div className={referenceUi.similarity}>
                        <div className="flex items-center justify-between gap-3"><label htmlFor={`${id}-similarity`} className="text-[11px] font-medium text-white/75">Match strength</label><output htmlFor={`${id}-similarity`} className="text-[11px] tabular-nums text-pink-300">{currentLevel.pct}</output></div>
                        <div className="relative flex h-6 items-center">
                            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-[3px] overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#ff2d87]" style={{ width: `${((similarity - 1) / 4) * 100}%` }} /></div>
                            <input id={`${id}-similarity`} type="range" min={1} max={5} step={1} value={similarity} aria-label="Reference similarity" aria-valuetext={`${currentLevel.pct} · ${currentLevel.label}`} aria-describedby={`${id}-similarity-help`} className={referenceUi.range}
                                onChange={event => { if (hasAccess) form.setValue('referenceSimilarity', Math.max(1, Math.min(5, Math.round(Number(event.target.value)))), { shouldValidate: true }); }} />
                        </div>
                        <div className="-mt-1 flex justify-between text-[10px] text-white/35" aria-hidden="true"><span>More freedom</span><span>Closer match</span></div>
                        <p id={`${id}-similarity-help`} className={referenceUi.hint}>{currentLevel.description}</p>
                    </div>}
                    {!generalImage && plan === 'Plus' && !canUploadMore && <div className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] px-3 py-2.5"><p className="text-[11px] leading-relaxed text-white/50">Add up to 3 references with Pro.</p>{plansLink}</div>}
                </> : <>
                    <div className="overflow-hidden pt-5"><ReferenceUpgradePreview /></div>
                    <div className="px-5 pb-5 pt-4">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-pink-300"><Lock size={11} aria-hidden="true" />Plus & Pro</span>
                        <h3 className="mt-2 text-xl font-semibold tracking-tight">Make it your own.</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-white/55">Guide your thumbnail with a reference image.</p>
                        <div className="mt-4">{plansLink}</div>
                    </div>
                </>}
                {planError && <p role="alert" className="mx-4 mb-4 rounded-lg bg-red-400/5 px-3 py-2 text-xs leading-relaxed text-red-200">{planError}</p>}
            </PopoverContent>
        </Popover>;
};
