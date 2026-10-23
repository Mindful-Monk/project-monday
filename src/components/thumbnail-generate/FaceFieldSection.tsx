import React, { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import { User, UploadCloud, X, Sparkles, AlertCircle, CheckCircle2, Zap } from 'lucide-react';
import { UseFormReturn, useWatch } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    FormField,
    FormItem,
} from "@/components/ui/form";
import { FormData } from '@/lib/api/thumbnailGenerateApi';
import { InfoTooltip } from './FormOptions';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface FaceFieldSectionProps {
    form: UseFormReturn<FormData>;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const PERSON_OPTIONS = [
    { value: 'auto', label: 'Auto', description: 'AI decides whether to include a person' },
    { value: 'yes', label: 'Yes', description: 'Always include a person in the scene' },
    { value: 'no', label: 'No', description: 'Scenery or objects only — no person' },
] as const;

const VALID_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

/** Face upload limit per plan — must match server */
const PLAN_FACE_LIMITS: Record<string, number> = {
    Free: 1,
    Basic: 1,
    Plus: 3,
    Pro: 5,
};

/**
 * Quality score based on photo count.
 * More reference photos = better face consistency.
 */
function getQualityConfig(count: number): {
    label: string;
    color: string;
    bg: string;
    border: string;
    width: string;
} {
    if (count === 0) return { label: '', color: '', bg: '', border: '', width: 'w-0' };
    if (count <= 1) return { label: 'Basic', color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20', width: 'w-1/4' };
    if (count <= 2) return { label: 'Good', color: 'text-yellow-300', bg: 'bg-yellow-300/10', border: 'border-yellow-300/20', width: 'w-2/4' };
    if (count <= 4) return { label: 'Great', color: 'text-[#FF2D87]', bg: 'bg-[#FF2D87]/10', border: 'border-[#FF2D87]/20', width: 'w-3/4' };
    return { label: 'Excellent', color: 'text-green-400', bg: 'bg-green-400/10', border: 'border-green-400/20', width: 'w-full' };
}

// ─── Component ─────────────────────────────────────────────────────────────────

export const FaceFieldSection: React.FC<FaceFieldSectionProps> = ({ form }) => {
    const { data: session } = useSession();
    const plan = session?.user?.subscriptionPlan || 'Free';
    const maxImages = PLAN_FACE_LIMITS[plan] ?? 1;

    const [faceImages, setFaceImages] = useState<string[]>([]);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isPopoverDragOver, setIsPopoverDragOver] = useState(false);
    const [uploadErrors, setUploadErrors] = useState<string[]>([]);
    const dragCounter = useRef(0);

    const modelVersion = useWatch({ control: form.control, name: 'modelVersion' });
    const includePerson = useWatch({ control: form.control, name: 'includePerson' });
    const isV1 = modelVersion === 'V1';
    const canUploadMore = faceImages.length < maxImages;
    const isActive = includePerson !== 'auto' || faceImages.length > 0;
    const quality = getQualityConfig(faceImages.length);
    const atLimit = faceImages.length >= maxImages;
    const isLimitedPlan = plan === 'Free' || plan === 'Basic';

    // Sync with form
    useEffect(() => {
        form.setValue('faceImages', faceImages, {
            shouldValidate: faceImages.length > 0,
        });
    }, [faceImages, form]);

    const processFiles = useCallback((files: File[]) => {
        setUploadErrors([]);
        const errors: string[] = [];
        const available = maxImages - faceImages.length;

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
                setFaceImages((prev) => [...prev, e.target?.result as string]);
            };
            reader.readAsDataURL(file);
        });

        if (errors.length) setUploadErrors(errors);
    }, [faceImages.length, maxImages]);

    const removeImage = useCallback((index: number) => {
        setFaceImages((prev) => prev.filter((_, i) => i !== index));
    }, []);

    // ── Chip label ──────────────────────────────────────────────────────────────
    const chipLabel = faceImages.length > 0
        ? `${faceImages.length} Face${faceImages.length > 1 ? 's' : ''}`
        : includePerson !== 'auto'
            ? `Person: ${includePerson!.charAt(0).toUpperCase() + includePerson!.slice(1)}`
            : 'Face';

    const handleDragEnter = useCallback((e: React.DragEvent) => {
        if (!canUploadMore) return;
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current++;
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
            setIsPopoverDragOver(true);
        }
    }, [canUploadMore]);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        if (!canUploadMore) return;
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current--;
        if (dragCounter.current === 0) {
            setIsPopoverDragOver(false);
        }
    }, [canUploadMore]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        if (!canUploadMore) return;
        e.preventDefault();
        e.stopPropagation();
    }, [canUploadMore]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        if (!canUploadMore) return;
        e.preventDefault();
        e.stopPropagation();
        setIsPopoverDragOver(false);
        dragCounter.current = 0;
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            processFiles(Array.from(e.dataTransfer.files));
        }
    }, [canUploadMore, processFiles]);

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    title="Face / reference image — upload your photo so AI places you in the thumbnail"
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
                    <User className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={2} />
                    <span>{chipLabel}</span>
                    {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF2D87] flex-shrink-0" />
                    )}
                </button>
            </PopoverTrigger>

            <PopoverContent
                className="relative w-[88vw] md:w-[340px] p-0 bg-[#111] border border-white/[0.08] rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] z-[60] overflow-hidden"
                align="start"
                sideOffset={8}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
            >
                {/* Drag overlay across the entire popover */}
                <AnimatePresence>
                    {isPopoverDragOver && canUploadMore && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 z-50 flex flex-col items-center justify-center p-6 bg-zinc-950/80 backdrop-blur-md border-2 border-dashed border-[#FF2D87]/40 rounded-2xl pointer-events-none"
                        >
                            <div className="p-3 rounded-full bg-[#FF2D87]/20 text-[#FF2D87] mb-2 animate-bounce">
                                <UploadCloud className="w-5 h-5" />
                            </div>
                            <p className="text-white font-bold text-xs text-center">
                                Drop face photos anywhere
                            </p>
                            <p className="text-[10px] text-zinc-400 mt-1 text-center">
                                JPG, PNG, WEBP · Up to {maxImages - faceImages.length} more
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ── Include person toggle ─────────────────────────────────────── */}
                <FormField
                    control={form.control}
                    name="includePerson"
                    render={({ field }) => (
                        <FormItem className="space-y-0">
                            <div className="flex items-center justify-between px-4 pt-3">
                                <span className="text-xs font-semibold text-white/70">
                                    Include person
                                </span>
                                <InfoTooltip content="Auto: AI decides. Yes: force a person in the scene. No: objects and scenery only." />
                            </div>
                            <div className="grid grid-cols-3 gap-2 p-3">
                                {PERSON_OPTIONS.map(({ value, label, description }) => {
                                    const selected = field.value === value;
                                    return (
                                        <button
                                            key={value}
                                            type="button"
                                            title={description}
                                            onClick={() => field.onChange(value)}
                                            className={`
                        py-2.5 rounded-xl text-xs font-semibold border
                        transition-all duration-150 cursor-pointer
                        ${selected
                                                    ? 'bg-[#FF2D87]/15 border-[#FF2D87]/35 text-[#FF2D87]'
                                                    : 'bg-white/[0.03] border-white/[0.07] text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-300 hover:border-white/[0.12]'
                                                }
                      `}
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </FormItem>
                    )}
                />

                {/* Divider */}
                <div className="mx-4 h-px bg-white/[0.05]" />


                {/* ── Upload area ───────────────────────────────────────────────── */}
                <div className="p-3 ">

                    {/* Plan quota row */}
                    <div className="mb-3 flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                        <div className="flex items-center gap-1.5">
                            <Zap className="w-3 h-3 text-[#FF2D87]" />
                            <span className="text-[10px] text-zinc-400 font-medium">
                                {plan} plan · <span className="text-white font-semibold">{maxImages} face{maxImages === 1 ? '' : 's'}</span> allowed
                            </span>
                        </div>
                        {isLimitedPlan && (
                            <Link
                                href="/pricing"
                                className="text-[10px] font-semibold text-[#FF2D87] hover:text-[#FF4D9E] transition-colors"
                            >
                                Upgrade →
                            </Link>
                        )}
                    </div>

                    <div className="pb-3 px-1">
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-semibold text-white/70">
                                Upload face
                            </span> <p className="text-[10px] text-zinc-600 mt-1">
                                {faceImages.length}/{maxImages} {maxImages === 1 ? 'Image' : 'Images'}
                            </p>

                        </div>
                    </div>

                    <div className="space-y-3">

                        {/* Image grid */}
                        {faceImages.length > 0 && (
                            <div className="grid grid-cols-4 gap-1.5">
                                {faceImages.map((img, i) => (
                                    <div
                                        key={i}
                                        className="relative aspect-square rounded-lg overflow-hidden border border-white/[0.07] group bg-white/[0.03]"
                                    >
                                        <Image
                                            src={img}
                                            alt={`Reference photo ${i + 1}`}
                                            fill
                                            sizes="96px"
                                            className="object-cover"
                                        />
                                        {/* Number badge */}
                                        <div className="absolute top-1 left-1 w-4 h-4 flex items-center justify-center rounded-md bg-black/70 backdrop-blur-sm">
                                            <span className="text-[9px] font-bold text-white">{i + 1}</span>
                                        </div>
                                        {/* Remove button */}
                                        <button
                                            type="button"
                                            onClick={() => removeImage(i)}
                                            className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                                            aria-label={`Remove photo ${i + 1}`}
                                        >
                                            <div className="p-1 rounded-lg bg-red-500/20 border border-red-500/30">
                                                <X className="w-3 h-3 text-red-400" />
                                            </div>
                                        </button>
                                    </div>
                                ))}

                                {/* Add more slot — shown inline with images when there's room */}
                                {canUploadMore && faceImages.length > 0 && (
                                    <label className="relative aspect-square rounded-lg border border-dashed border-white/[0.1] flex items-center justify-center cursor-pointer hover:border-[#FF2D87]/30 hover:bg-[#FF2D87]/[0.04] transition-all duration-150 group/add">
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/jpeg,image/png,image/webp"
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            onDrop={(e) => e.preventDefault()}
                                            onChange={(e) => e.target.files && processFiles(Array.from(e.target.files))}
                                        />
                                        <span className="text-lg text-zinc-600 group-hover/add:text-[#FF2D87] transition-colors leading-none">+</span>
                                    </label>
                                )}
                            </div>
                        )}

                        {/* Drop zone — full size when no images yet */}
                        {canUploadMore && faceImages.length === 0 && (
                            <div
                                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                                onDragLeave={() => setIsDragOver(false)}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setIsDragOver(false);
                                    setIsPopoverDragOver(false);
                                    dragCounter.current = 0;
                                    processFiles(Array.from(e.dataTransfer.files));
                                }}
                                className={`
                            relative border border-dashed rounded-xl p-6 text-center
                            transition-all duration-200 cursor-pointer group
                            ${isDragOver
                                        ? 'border-[#FF2D87]/40 bg-[#FF2D87]/[0.06]'
                                        : 'border-white/[0.08] bg-white/[0.02] hover:border-white/[0.16] hover:bg-white/[0.04]'
                                    }
                          `}
                            >
                                <input
                                    type="file"
                                    multiple
                                    accept="image/jpeg,image/png,image/webp"
                                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                    onDrop={(e) => e.preventDefault()}
                                    onChange={(e) => e.target.files && processFiles(Array.from(e.target.files))}
                                />
                                <div className="flex flex-col items-center gap-2.5 pointer-events-none">
                                    <div className={`
                      p-2.5 rounded-xl transition-all duration-200
                      ${isDragOver
                                            ? 'bg-[#FF2D87]/15 text-[#FF2D87]'
                                            : 'bg-white/[0.04] text-zinc-500 group-hover:bg-white/[0.08] group-hover:text-zinc-300'
                                        }
                    `}>
                                        <UploadCloud className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-zinc-300">
                                            Drop photos here or click to browse
                                        </p>
                                        <p className="text-[10px] text-zinc-600 mt-1">
                                            JPG, PNG, WEBP · Max {MAX_FILE_SIZE_MB}MB · Up to {maxImages} photos
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Upload errors */}
                        {uploadErrors.length > 0 && (
                            <div className="space-y-1">
                                {uploadErrors.map((err, i) => (
                                    <div
                                        key={i}
                                        className="flex items-start gap-2 px-3 py-2 bg-red-500/[0.07] border border-red-500/[0.15] rounded-lg"
                                    >
                                        <AlertCircle className="w-3 h-3 text-red-400 flex-shrink-0 mt-0.5" />
                                        <p className="text-[10px] text-red-400 leading-relaxed">{err}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                    </div>
                </div>

            </PopoverContent>
        </Popover>
    );
};