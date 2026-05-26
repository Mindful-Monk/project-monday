import React, { useState, useCallback, useRef } from 'react';
import Image from 'next/image';
import { ImagePlus, UploadCloud, X, AlertCircle, Lock, Zap, PictureInPicture, PictureInPicture2 } from 'lucide-react';
import { UseFormReturn } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { FormData } from '@/lib/api/thumbnailGenerateApi';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { UpgradePopup } from '@/components/UpgradePopup';

// ─── Constants ─────────────────────────────────────────────────────────────────

const VALID_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

/** Reference image limit per plan — must match server */
const PLAN_REF_LIMITS: Record<string, number> = {
    Free: 0,
    Basic: 0,
    Plus: 1,
    Pro: 3,
};

// ─── Similarity levels ─────────────────────────────────────────────────────────

const SIMILARITY_LEVELS = [
    {
        level: 1,
        pct: '20%',
        label: 'Just the vibe',
        description: 'Take very loose inspiration from the reference. Same general energy and mood only. Layout, colors, and composition are completely up to the AI.',
    },
    {
        level: 2,
        pct: '40%',
        label: 'Style inspired',
        description: 'Use the reference for color palette and overall visual style. Layout and composition can differ significantly. Feel free to reinterpret creatively.',
    },
    {
        level: 3,
        pct: '60%',
        label: 'Noticeably similar',
        description: 'Mirror the general composition and color scheme of the reference. The thumbnail should feel like it belongs to the same channel or series.',
    },
    {
        level: 4,
        pct: '80%',
        label: 'Very close',
        description: "Closely follow the reference thumbnail's layout, color palette, text placement, and composition. Recreate the structure with new content.",
    },
    {
        level: 5,
        pct: '100%',
        label: 'Exact style',
        description: 'Recreate this thumbnail as closely as possible with the same layout, colors, text style, and composition. Replace the subject with the provided face and update the title text.',
    },
] as const;

// ─── Props ──────────────────────────────────────────────────────────────────────

interface ReferenceImageFieldSectionProps {
    form: UseFormReturn<FormData>;
}

// ─── Component ─────────────────────────────────────────────────────────────────

export const ReferenceImageFieldSection: React.FC<ReferenceImageFieldSectionProps> = ({ form }) => {
    const { data: session } = useSession();
    const plan = session?.user?.subscriptionPlan || 'Free';
    const maxImages = PLAN_REF_LIMITS[plan] ?? 0;
    const hasAccess = maxImages > 0; // Plus & Pro only

    const [refImages, setRefImages] = useState<string[]>([]);
    const [similarity, setSimilarity] = useState<number>(3);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isPopoverDragOver, setIsPopoverDragOver] = useState(false);
    const [uploadErrors, setUploadErrors] = useState<string[]>([]);
    const [showUpgradePopup, setShowUpgradePopup] = useState(false);
    const dragCounter = useRef(0);

    const canUploadMore = refImages.length < maxImages;
    const isActive = refImages.length > 0;
    const currentLevel = SIMILARITY_LEVELS[similarity - 1];

    // Sync images with form
    const syncForm = useCallback((images: string[]) => {
        form.setValue('referenceImages', images, { shouldValidate: images.length > 0 });
    }, [form]);

    // Sync similarity with form
    const handleSimilarityChange = useCallback((val: number) => {
        setSimilarity(val);
        form.setValue('referenceSimilarity', val);
    }, [form]);

    const processFiles = useCallback((files: File[]) => {
        if (!hasAccess) return;
        setUploadErrors([]);
        const errors: string[] = [];
        const available = maxImages - refImages.length;

        files.slice(0, available).forEach((file) => {
            if (!VALID_TYPES.includes(file.type)) {
                errors.push(`${file.name} — only JPG, PNG, WEBP allowed`);
                return;
            }
            if (file.size > MAX_FILE_SIZE_BYTES) {
                errors.push(`${file.name} — must be under ${MAX_FILE_SIZE_MB}MB`);
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                setRefImages((prev) => {
                    const next = [...prev, e.target?.result as string];
                    syncForm(next);
                    return next;
                });
            };
            reader.readAsDataURL(file);
        });

        if (errors.length) setUploadErrors(errors);
    }, [refImages.length, syncForm, hasAccess, maxImages]);

    const removeImage = useCallback((index: number) => {
        setRefImages((prev) => {
            const next = prev.filter((_, i) => i !== index);
            syncForm(next);
            return next;
        });
    }, [syncForm]);

    // ── Chip label ──────────────────────────────────────────────────────────────
    const chipLabel = refImages.length > 0
        ? `${refImages.length} Ref${refImages.length > 1 ? 's' : ''} · ${currentLevel.pct}`
        : 'Reference';

    // ── Drag handlers ───────────────────────────────────────────────────────────
    const handleDragEnter = useCallback((e: React.DragEvent) => {
        if (!canUploadMore) return;
        e.preventDefault(); e.stopPropagation();
        dragCounter.current++;
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) setIsPopoverDragOver(true);
    }, [canUploadMore]);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        if (!canUploadMore) return;
        e.preventDefault(); e.stopPropagation();
        dragCounter.current--;
        if (dragCounter.current === 0) setIsPopoverDragOver(false);
    }, [canUploadMore]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        if (!canUploadMore) return;
        e.preventDefault(); e.stopPropagation();
    }, [canUploadMore]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        if (!canUploadMore) return;
        e.preventDefault(); e.stopPropagation();
        setIsPopoverDragOver(false);
        dragCounter.current = 0;
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) processFiles(Array.from(e.dataTransfer.files));
    }, [canUploadMore, processFiles]);

    // Slider fill percentage for styling
    const sliderFillPct = ((similarity - 1) / 4) * 100;


    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        title="Upload reference images — give the AI visual style or composition examples"
                        className={`
                        inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl
                        text-xs font-medium border transition-all duration-200
                        data-[state=open]:bg-[#FF2D87]/10
                        data-[state=open]:border-[#FF2D87]/30
                        data-[state=open]:text-[#FF2D87]
                        ${isActive
                                ? 'bg-[#FF2D87]/10 border-[#FF2D87]/25 text-[#FF2D87]'
                                : 'bg-white/[0.04] border-white/[0.08] text-white/50 hover:bg-white/[0.07] hover:text-white/70'
                            }
                    `}
                    >
                        <PictureInPicture2 className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={2} />
                        <span>{chipLabel}</span>
                        {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#FF2D87] flex-shrink-0" />}
                    </button>
                </PopoverTrigger>

                <PopoverContent
                    className="relative w-[88vw] md:w-[340px] p-0 bg-[#111] border border-white/[0.08] rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] z-[60] overflow-hidden"
                    align="start"
                    sideOffset={8}
                    onDragEnter={hasAccess ? handleDragEnter : undefined}
                    onDragLeave={hasAccess ? handleDragLeave : undefined}
                    onDragOver={hasAccess ? handleDragOver : undefined}
                    onDrop={hasAccess ? handleDrop : undefined}
                >
                    {/* Drag overlay */}
                    <AnimatePresence>
                        {isPopoverDragOver && canUploadMore && hasAccess && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 z-50 flex flex-col items-center justify-center p-6 bg-zinc-950/80 backdrop-blur-md border-2 border-dashed border-[#FF2D87]/40 rounded-2xl pointer-events-none"
                            >
                                <div className="p-3 rounded-full bg-[#FF2D87]/20 text-[#FF2D87] mb-2 animate-bounce">
                                    <UploadCloud className="w-5 h-5" />
                                </div>
                                <p className="text-white font-bold text-xs text-center">Drop reference images here</p>
                                <p className="text-[10px] text-zinc-400 mt-1 text-center">
                                    JPG, PNG, WEBP · Up to {maxImages - refImages.length} more
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Header */}
                    <div className="flex items-center justify-between px-4 pt-3.5 pb-1">
                        <div>
                            <span className="text-xs font-semibold text-white/70">Reference Images</span>
                            <p className="text-[10px] text-zinc-600 mt-0.5">Show the AI your visual style or composition</p>
                        </div>
                        {hasAccess && (
                            <span className="text-[10px] text-zinc-600">{refImages.length}/{maxImages}</span>
                        )}
                        {!hasAccess && (
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FF2D87]/10 border border-[#FF2D87]/20">
                                <Lock className="w-2.5 h-2.5 text-[#FF2D87]" />
                                <span className="text-[10px] text-[#FF2D87] font-medium">Plus+</span>
                            </div>
                        )}
                    </div>

                    {/* Plan quota row — for Plus users (Pro doesn't need upgrade nudge) */}
                    {hasAccess && (
                        <div className="mx-3 mb-2 flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                            <div className="flex items-center gap-1.5">
                                <Zap className="w-3 h-3 text-[#FF2D87]" />
                                <span className="text-[10px] text-zinc-400 font-medium">
                                    {plan} plan · <span className="text-white font-semibold">{maxImages} ref image{maxImages === 1 ? '' : 's'}</span> allowed
                                </span>
                            </div>
                            {plan === 'Plus' && (
                                <Link href="/pricing" className="text-[10px] font-semibold text-[#FF2D87] hover:text-[#FF4D9E] transition-colors">
                                    Upgrade to Pro →
                                </Link>
                            )}
                        </div>
                    )}

                    <div className="mx-4 h-px bg-white/[0.05] mb-3" />

                    {/* Upload area */}
                    <div className="px-3 space-y-3">

                        {/* ── Unlocked: normal upload for Plus/Pro ── */}
                        {hasAccess && (
                            <>
                                {/* Image grid */}
                                {refImages.length > 0 && (
                                    <div className="grid grid-cols-4 gap-1.5">
                                        {refImages.map((img, i) => (
                                            <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-white/[0.07] group bg-white/[0.03]">
                                                <Image src={img} alt={`Reference image ${i + 1}`} fill sizes="96px" className="object-cover" />
                                                <div className="absolute top-1 left-1 w-4 h-4 flex items-center justify-center rounded-md bg-black/70 backdrop-blur-sm">
                                                    <span className="text-[9px] font-bold text-white">{i + 1}</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeImage(i)}
                                                    className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                                                    aria-label={`Remove reference image ${i + 1}`}
                                                >
                                                    <div className="p-1 rounded-lg bg-red-500/20 border border-red-500/30">
                                                        <X className="w-3 h-3 text-red-400" />
                                                    </div>
                                                </button>
                                            </div>
                                        ))}
                                        {canUploadMore && refImages.length > 0 && (
                                            <label className="relative aspect-square rounded-lg border border-dashed border-white/[0.1] flex items-center justify-center cursor-pointer hover:border-[#FF2D87]/30 hover:bg-[#FF2D87]/[0.04] transition-all duration-150 group/add">
                                                <input
                                                    type="file" multiple accept="image/jpeg,image/png,image/webp"
                                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                                    onDrop={(e) => e.preventDefault()}
                                                    onChange={(e) => e.target.files && processFiles(Array.from(e.target.files))}
                                                />
                                                <span className="text-lg text-zinc-600 group-hover/add:text-[#FF2D87] transition-colors leading-none">+</span>
                                            </label>
                                        )}
                                    </div>
                                )}

                                {/* Drop zone — shown when no images yet */}
                                {canUploadMore && refImages.length === 0 && (
                                    <div
                                        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                                        onDragLeave={() => setIsDragOver(false)}
                                        onDrop={(e) => {
                                            e.preventDefault(); e.stopPropagation();
                                            setIsDragOver(false); setIsPopoverDragOver(false);
                                            dragCounter.current = 0;
                                            processFiles(Array.from(e.dataTransfer.files));
                                        }}
                                        className={`
                                        relative border border-dashed rounded-xl p-6 text-center
                                        transition-all duration-200 cursor-pointer group
                                        ${isDragOver ? 'border-[#FF2D87]/40 bg-[#FF2D87]/[0.06]' : 'border-white/[0.08] bg-white/[0.02] hover:border-white/[0.16] hover:bg-white/[0.04]'}
                                    `}
                                    >
                                        <input
                                            type="file" multiple accept="image/jpeg,image/png,image/webp"
                                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                            onDrop={(e) => e.preventDefault()}
                                            onChange={(e) => e.target.files && processFiles(Array.from(e.target.files))}
                                        />
                                        <div className="flex flex-col items-center gap-2.5 pointer-events-none">
                                            <div className={`p-2.5 rounded-xl transition-all duration-200 ${isDragOver ? 'bg-[#FF2D87]/15 text-[#FF2D87]' : 'bg-white/[0.04] text-zinc-500 group-hover:bg-white/[0.08] group-hover:text-zinc-300'}`}>
                                                <UploadCloud className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-medium text-zinc-300">Drop images here or click to browse</p>
                                                <p className="text-[10px] text-zinc-600 mt-1">JPG, PNG, WEBP · Max {MAX_FILE_SIZE_MB}MB · Up to {maxImages} image{maxImages === 1 ? '' : 's'}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {/* ── Locked: upgrade prompt for Free/Basic ── */}
                        {!hasAccess && (
                            <div
                                onClick={() => setShowUpgradePopup(true)}
                                className="relative border border-dashed rounded-xl p-6 text-center transition-all duration-200 cursor-pointer group border-white/[0.06] bg-white/[0.01] hover:border-white/[0.1] hover:bg-white/[0.03]"
                            >
                                <div className="flex flex-col items-center gap-2.5">
                                    <div className="p-2.5 rounded-xl bg-white/[0.04] text-zinc-600">
                                        <Lock className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-zinc-400">
                                            Reference images are a{' '}
                                            <span className="text-[#FF2D87] font-semibold">Plus+</span>{' '}feature
                                        </p>
                                        <p className="text-[10px] text-zinc-600 mt-1">
                                            Upload an example thumbnail to guide the AI's style
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        className="text-[10px] text-[#FF2D87]/70 hover:text-[#FF2D87] mt-0.5 transition-colors cursor-pointer font-semibold"
                                    >
                                        Upgrade to unlock →
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Upload errors */}
                        {uploadErrors.length > 0 && (
                            <div className="space-y-1">
                                {uploadErrors.map((err, i) => (
                                    <div key={i} className="flex items-start gap-2 px-3 py-2 bg-red-500/[0.07] border border-red-500/[0.15] rounded-lg">
                                        <AlertCircle className="w-3 h-3 text-red-400 flex-shrink-0 mt-0.5" />
                                        <p className="text-[10px] text-red-400 leading-relaxed">{err}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── Similarity Slider ─────────────────────────────────────────────────── */}
                    <div className="mx-4 h-px bg-white/[0.05] mt-3" />
                    <div
                        className={`px-4 pt-3 pb-4 relative ${!hasAccess ? 'opacity-40 pointer-events-none select-none' : ''}`}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-white/70">Similarity</span>
                                {!hasAccess && (
                                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FF2D87]/10 border border-[#FF2D87]/20">
                                        <Lock className="w-2.5 h-2.5 text-[#FF2D87]" />
                                        <span className="text-[10px] text-[#FF2D87] font-medium">Plus+</span>
                                    </div>
                                )}
                            </div>
                            <span className="text-xs font-light text-[#fb5fa3ff]">
                                {currentLevel.pct} — {currentLevel.label}
                            </span>
                        </div>

                        {/* Track + thumb */}
                        <div className="relative">
                            <input
                                type="range"
                                min={1}
                                max={5}
                                step={1}
                                value={similarity}
                                onChange={(e) => handleSimilarityChange(Number(e.target.value))}
                                className="w-full h-1.5 appearance-none rounded-full cursor-pointer outline-none"
                                style={{
                                    background: `linear-gradient(to right, #FF2D87 0%, #FF2D87 ${sliderFillPct}%, rgba(255,255,255,0.08) ${sliderFillPct}%, rgba(255,255,255,0.08) 100%)`,
                                }}
                            />
                            {/* Tick marks */}
                            <div className="flex justify-between mt-1.5 px-0.5">
                                {SIMILARITY_LEVELS.map(({ level, pct }) => (
                                    <button
                                        key={level}
                                        type="button"
                                        onClick={() => handleSimilarityChange(level)}
                                        className={`text-[9px] font-semibold transition-colors ${similarity === level ? 'text-[#FF2D87]' : 'text-zinc-600 hover:text-zinc-400'}`}
                                    >
                                        {pct}
                                    </button>
                                ))}
                            </div>
                        </div>


                    </div>

                    {/* Slider thumb style */}
                    <style dangerouslySetInnerHTML={{ __html: `
                        input[type='range']::-webkit-slider-thumb {
                            -webkit-appearance: none;
                            width: 16px; height: 16px;
                            border-radius: 50%;
                            background: #FF2D87;
                            border: 2px solid #fff;
                            box-shadow: 0 0 0 3px rgba(255,45,135,0.3);
                            cursor: pointer;
                            transition: box-shadow 0.15s;
                        }
                        input[type='range']::-webkit-slider-thumb:hover {
                            box-shadow: 0 0 0 5px rgba(255,45,135,0.25);
                        }
                        input[type='range']::-moz-range-thumb {
                            width: 16px; height: 16px;
                            border-radius: 50%;
                            background: #FF2D87;
                            border: 2px solid #fff;
                            cursor: pointer;
                        }
                    ` }} />
                </PopoverContent>
            </Popover>

            <UpgradePopup
                isOpen={showUpgradePopup}
                onClose={() => setShowUpgradePopup(false)}
                title="Unlock Reference Images"
                description={
                    <>
                        Upgrade to{' '}
                        <span className="text-[#FF2D87] font-medium">Plus</span>{' '}
                        or{' '}
                        <span className="text-[#FF2D87] font-medium">Pro</span>{' '}
                        to upload reference images that guide the AI's style and composition.
                    </>
                }
            />
        </>
    );
};
