"use client"
import React, { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    X, UploadCloud, AlertCircle, Sparkles, Loader2,
    Globe, Lock, Tag, ChevronRight, Check, RotateCcw,
    Palette, Zap
} from 'lucide-react'
import Image from 'next/image'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import UploadLibraryButton from '@/components/uploads/UploadLibraryButton'
import { saveUploadFile } from '@/lib/api/uploads'
import { UpgradePopup } from '@/components/UpgradePopup'

/** Style limit per plan — must match server */
export const PLAN_STYLE_LIMITS: Record<string, number> = {
    Free: 1,
    Basic: 1,
    Plus: 3,
    Pro: 6,
}

/** Credits deducted per style creation — must match server */
const STYLE_CREDIT_COST = 5;

// ─── Constants ──────────────────────────────────────────────────────────────────

const VALID_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_SIZE_MB = 5
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024
const MIN_IMAGES = 3
const MAX_IMAGES = 6

// ─── Types ──────────────────────────────────────────────────────────────────────

export interface CreateStyleModalProps {
    open: boolean
    onClose: () => void
    onCreated: () => void
}

type Step = 'upload' | 'details'

// ─── Helpers ────────────────────────────────────────────────────────────────────

function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => resolve(e.target?.result as string)
        reader.onerror = reject
        reader.readAsDataURL(file)
    })
}

// ─── Image thumbnail in upload grid ─────────────────────────────────────────────

const UploadedThumb = ({
    src, index, onRemove
}: { src: string; index: number; onRemove: () => void }) => (
    <motion.div
        layout
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.18 }}
        className="relative aspect-video rounded-xl overflow-hidden border border-white/[0.08] group bg-white/[0.03]"
    >
        <Image src={src} alt={`Upload ${index + 1}`} fill sizes="96px" className="object-cover" />
        {/* Position badge */}
        <div className="absolute top-1.5 left-1.5 w-5 h-5 rounded-md bg-black/70 backdrop-blur-sm flex items-center justify-center">
            <span className="text-xs font-bold text-white">{index + 1}</span>
        </div>
        {/* Remove overlay */}
        <button
            type="button"
            onClick={onRemove}
            className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
        >
            <div className="p-1.5 rounded-lg bg-red-500/20 border border-red-500/30">
                <X className="w-3.5 h-3.5 text-red-400" />
            </div>
        </button>
    </motion.div>
)

// ─── Step indicator ──────────────────────────────────────────────────────────────

const StepIndicator = ({ step }: { step: Step }) => (
    <div className="flex items-center gap-2">
        {(['upload', 'details'] as Step[]).map((s, i) => (
            <React.Fragment key={s}>
                <div className={`flex items-center gap-1.5 ${step === s ? 'text-white' : step === 'details' && s === 'upload' ? 'text-emerald-400' : 'text-zinc-400'}`}>
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${step === s
                        ? 'bg-[#FF2D87] border-[#FF2D87] text-white'
                        : step === 'details' && s === 'upload'
                            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                            : 'bg-white/[0.05] border-white/[0.1] text-zinc-400'
                        }`}>
                        {step === 'details' && s === 'upload' ? <Check className="w-3 h-3" /> : i + 1}
                    </div>
                    <span className="text-xs font-semibold capitalize">{s === 'upload' ? 'Upload' : 'Details'}</span>
                </div>
                {i === 0 && <div className="w-8 h-px bg-white/[0.08]" />}
            </React.Fragment>
        ))}
    </div>
)

// ─── Main modal ──────────────────────────────────────────────────────────────────

export const CreateStyleModal: React.FC<CreateStyleModalProps> = ({ open, onClose, onCreated }) => {
    const { data: session } = useSession()
    const plan = session?.user?.subscriptionPlan || 'Free'
    const styleLimit = PLAN_STYLE_LIMITS[plan] ?? 1

    const [step, setStep] = useState<Step>('upload')
    const [showPlanOptions, setShowPlanOptions] = useState(false)
    const [images, setImages] = useState<string[]>([])
    const [uploadErrors, setUploadErrors] = useState<string[]>([])
    const [isDragOver, setIsDragOver] = useState(false)

    // Details step state
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [tags, setTags] = useState<string[]>([])
    const [tagInput, setTagInput] = useState('')
    const [category, setCategory] = useState('other')
    const [isPublic, setIsPublic] = useState(false)

    // Async state
    const [analyzing, setAnalyzing] = useState(false)
    const [analyzeError, setAnalyzeError] = useState('')
    const [saving, setSaving] = useState(false)
    const [saveError, setSaveError] = useState('')
    const [insufficientCredits, setInsufficientCredits] = useState(false)
    const [confirmed, setConfirmed] = useState(false)
    const [suggestedName, setSuggestedName] = useState('')

    const dragCounter = useRef(0)

    // Reset when modal opens
    useEffect(() => {
        if (open) {
            setStep('upload')
            setImages([])
            setUploadErrors([])
            setName('')
            setDescription('')
            setTags([])
            setTagInput('')
            setCategory('other')
            setIsPublic(false)
            setAnalyzeError('')
            setSaveError('')
            setInsufficientCredits(false)
            setConfirmed(false)
            setSuggestedName('')
        }
    }, [open])

    const processFiles = useCallback(async (files: File[]) => {
        setUploadErrors([])
        const errors: string[] = []
        const available = MAX_IMAGES - images.length

        const toProcess = files.slice(0, available)
        const base64Results: string[] = []

        for (const file of toProcess) {
            if (!VALID_TYPES.includes(file.type)) {
                errors.push(`${file.name} — only JPG, PNG, WEBP allowed`)
                continue
            }
            if (file.size > MAX_FILE_SIZE_BYTES) {
                errors.push(`${file.name} — must be under ${MAX_FILE_SIZE_MB}MB`)
                continue
            }
            try {
                const b64 = session?.user?.id ? (await saveUploadFile(file, session.user.id)).url : await fileToBase64(file)
                base64Results.push(b64)
            } catch {
                errors.push(`${file.name} — failed to read file`)
            }
        }

        if (errors.length) setUploadErrors(errors)
        if (base64Results.length > 0) {
            setImages(prev => [...prev, ...base64Results].slice(0, MAX_IMAGES))
        }
    }, [images.length, session?.user?.id])

    const removeImage = useCallback((index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index))
    }, [])

    // Drag handlers
    const handleDragEnter = useCallback((e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation()
        dragCounter.current++
        setIsDragOver(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation()
        dragCounter.current--
        if (dragCounter.current === 0) setIsDragOver(false)
    }, [])

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation()
        setIsDragOver(false)
        dragCounter.current = 0
        if (e.dataTransfer.files?.length) processFiles(Array.from(e.dataTransfer.files))
    }, [processFiles])

    const handleAnalyze = async () => {
        if (images.length < MIN_IMAGES) return
        setAnalyzeError('')
        setInsufficientCredits(false)
        setAnalyzing(true)
        try {
            const res = await fetch('/api/styles/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ images: images.slice(0, 3) }),
            })
            const json = await res.json()
            if (!json.success) {
                if (json.insufficientCredits) {
                    setInsufficientCredits(true)
                }
                throw new Error(json.message)
            }
            if (json.name) { setName(json.name); setSuggestedName(json.name) }
            setDescription(json.description ?? '')
            setTags(json.tags ?? [])
            setCategory(json.category ?? 'other')
            setStep('details')
        } catch (e: any) {
            setAnalyzeError(e.message ?? 'Analysis failed. Please try again.')
        } finally {
            setAnalyzing(false)
        }
    }

    const handleAddTag = () => {
        const t = tagInput.trim().toLowerCase()
        if (t && !tags.includes(t) && tags.length < 6) {
            setTags(prev => [...prev, t])
            setTagInput('')
        }
    }

    const handleSave = async () => {
        if (!name.trim() || !description.trim()) return
        setSaveError('')
        setInsufficientCredits(false)
        setSaving(true)
        try {
            const res = await fetch('/api/styles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, description, images, isPublic, tags, category }),
            })
            const json = await res.json()
            if (!json.success) {
                if (json.insufficientCredits) {
                    setInsufficientCredits(true)
                }
                throw new Error(json.message)
            }
            onCreated()
            onClose()
        } catch (e: any) {
            setSaveError(e.message ?? 'Failed to save style.')
        } finally {
            setSaving(false)
        }
    }

    const canAnalyze = images.length >= MIN_IMAGES && !analyzing && confirmed
    const canSave = name.trim().length > 0 && description.trim().length > 0 && !saving

    if (!open) return null

    return (
        <><AnimatePresence>
            {open && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100]"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        className="fixed inset-0 z-[101] flex items-center justify-center p-4"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="w-full max-w-2xl bg-[#111] border border-white/[0.08] rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[92vh]">

                            {/* ── Header ── */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06] flex-shrink-0">
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-lg bg-[#FF2D87]/10 border border-[#FF2D87]/20">
                                        <Palette className="w-4 h-4 text-[#FF2D87]" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-sm font-bold text-white">Create Style</h2>
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-400">
                                                <Zap className="w-2.5 h-2.5" />
                                                {STYLE_CREDIT_COST} credits
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 mt-0.5">Upload your best thumbnails — AI learns your exact look</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <StepIndicator step={step} />
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-all"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* ── Body ── */}
                            <div className="flex-1 overflow-y-auto">

                                {/* Plan quota badge */}
                                <div className="mx-6 mt-4 flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                                    <div className="flex items-center gap-2">
                                        <Zap className="w-3.5 h-3.5 text-[#FF2D87]" />
                                        <span className="text-xs text-zinc-400 font-medium">
                                            {plan} plan · <span className="text-white font-semibold">{styleLimit} style{styleLimit === 1 ? '' : 's'}</span> allowed
                                        </span>
                                    </div>
                                    {plan !== 'Pro' ? (
                                        <button type="button" onClick={() => setShowPlanOptions(true)} className="rounded-md px-2 py-1.5 text-xs font-medium text-pink-300 hover:bg-pink-400/10 focus-visible:outline-2 focus-visible:outline-pink-400">
                                            Higher limits
                                        </button>
                                    ) : null}
                                </div>

                                <AnimatePresence mode="wait">

                                    {/* ── STEP 1: UPLOAD ── */}
                                    {step === 'upload' && (
                                        <motion.div
                                            key="upload"
                                            initial={{ opacity: 0, x: -12 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 12 }}
                                            className="p-6 space-y-4"
                                        >
                                            {/* Instructions */}
                                            <div className="px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                                                <p className="text-xs text-zinc-400 leading-relaxed">
                                                    Upload <span className="text-white font-semibold">{MIN_IMAGES}–{MAX_IMAGES} of your best thumbnails</span>. AI will analyze them together to detect your color palette, typography, composition style, and visual energy — then write a description that reproduces your exact aesthetic.
                                                </p>
                                                <p className="text-xs text-zinc-400 mt-1.5">
                                                    The first 3 images matter most.
                                                </p>
                                            </div>

                                            <UploadLibraryButton disabled={saving || analyzing} limit={MAX_IMAGES - images.length} maxBytes={MAX_FILE_SIZE_BYTES} onSelect={selected => setImages(previous => [...new Set([...previous, ...selected.map(image => image.url)])].slice(0, MAX_IMAGES))} />

                                            {/* Upload area */}
                                            <div
                                                onDragEnter={handleDragEnter}
                                                onDragLeave={handleDragLeave}
                                                onDragOver={e => e.preventDefault()}
                                                onDrop={handleDrop}
                                                className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-200 ${isDragOver
                                                    ? 'border-[#FF2D87]/50 bg-[#FF2D87]/[0.04]'
                                                    : images.length < MAX_IMAGES
                                                        ? 'border-white/[0.08] hover:border-white/[0.14] hover:bg-white/[0.02]'
                                                        : 'border-white/[0.04] bg-white/[0.01] opacity-60'
                                                    }`}
                                            >
                                                {images.length < MAX_IMAGES && (
                                                    <input
                                                        type="file"
                                                        multiple
                                                        accept="image/jpeg,image/png,image/webp"
                                                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                                        onChange={e => e.target.files && processFiles(Array.from(e.target.files))}
                                                    />
                                                )}
                                                <div className="flex flex-col items-center gap-3 pointer-events-none">
                                                    <div className={`p-3 rounded-xl transition-all ${isDragOver ? 'bg-[#FF2D87]/15 text-[#FF2D87]' : 'bg-white/[0.05] text-zinc-500'}`}>
                                                        <UploadCloud className="w-6 h-6" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-white/70">
                                                            {images.length >= MAX_IMAGES
                                                                ? 'Maximum images reached'
                                                                : 'Drop thumbnails here or click to browse'
                                                            }
                                                        </p>
                                                        <p className="text-xs text-zinc-400 mt-1">
                                                            JPG, PNG, WEBP · Max {MAX_FILE_SIZE_MB}MB each · {images.length}/{MAX_IMAGES} uploaded
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Progress bar */}
                                            <div className="space-y-1.5">
                                                <div className="flex justify-between text-xs text-zinc-400">
                                                    <span>{images.length} of {MAX_IMAGES} images</span>
                                                    <span className={images.length >= MIN_IMAGES ? 'text-emerald-400' : 'text-zinc-400'}>
                                                        {images.length >= MIN_IMAGES ? `Ready to analyze` : `${MIN_IMAGES - images.length} more needed`}
                                                    </span>
                                                </div>
                                                <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
                                                    <motion.div
                                                        className={`h-full rounded-full transition-colors ${images.length >= MIN_IMAGES ? 'bg-emerald-500' : 'bg-[#FF2D87]'}`}
                                                        style={{ width: `${(images.length / MAX_IMAGES) * 100}%` }}
                                                        transition={{ duration: 0.3 }}
                                                    />
                                                </div>
                                            </div>

                                            {/* Image grid */}
                                            {images.length > 0 && (
                                                <div className="grid grid-cols-5 gap-2">
                                                    <AnimatePresence>
                                                        {images.map((img, i) => (
                                                            <UploadedThumb
                                                                key={img.slice(0, 40) + i}
                                                                src={img}
                                                                index={i}
                                                                onRemove={() => removeImage(i)}
                                                            />
                                                        ))}
                                                    </AnimatePresence>
                                                </div>
                                            )}

                                            {/* Upload errors */}
                                            {uploadErrors.length > 0 && (
                                                <div className="space-y-1.5">
                                                    {uploadErrors.map((err, i) => (
                                                        <div key={i} className="flex items-start gap-2 px-3 py-2 bg-red-500/[0.07] border border-red-500/[0.15] rounded-xl">
                                                            <AlertCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
                                                            <p className="text-xs text-red-400 leading-relaxed">{err}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Rights confirmation checkbox */}
                                            <label className="flex items-start gap-3 cursor-pointer select-none group">
                                                <div className="relative mt-0.5 flex-shrink-0">
                                                    <input
                                                        type="checkbox"
                                                        checked={confirmed}
                                                        onChange={e => setConfirmed(e.target.checked)}
                                                        className="sr-only"
                                                    />
                                                    <div className={`w-4 h-4 rounded border transition-all ${confirmed
                                                        ? 'bg-[#FF2D87] border-[#FF2D87]'
                                                        : 'bg-white/[0.04] border-white/[0.15] group-hover:border-white/[0.3]'
                                                        }`}>
                                                        {confirmed && <Check className="w-3 h-3 text-white absolute top-0.5 left-0.5" />}
                                                    </div>
                                                </div>
                                                <span className="text-xs text-zinc-400 leading-relaxed">
                                                    I confirm these are my own thumbnails or I have rights to use them.
                                                </span>
                                            </label>

                                            {/* Insufficient credits error (step 1) */}
                                            {insufficientCredits && (
                                                <div className="flex items-start gap-3 px-4 py-3 bg-amber-500/[0.07] border border-amber-500/[0.2] rounded-xl">
                                                    <Zap className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs text-amber-300 font-semibold mb-0.5">Not enough credits</p>
                                                        <p className="text-xs text-amber-400/70">Creating a style costs {STYLE_CREDIT_COST} credits.</p>
                                                    </div>
                                                    <Link
                                                        href="/pricing#credit-packs"
                                                        onClick={onClose}
                                                        className="flex-shrink-0 text-xs font-bold text-amber-400 hover:text-amber-300 underline transition-colors"
                                                    >
                                                        Buy Credits
                                                    </Link>
                                                </div>
                                            )}

                                            {/* Analyze error */}
                                            {analyzeError && !insufficientCredits && (
                                                <div className="flex items-start gap-2 px-3 py-2.5 bg-red-500/[0.07] border border-red-500/[0.15] rounded-xl">
                                                    <AlertCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
                                                    <p className="text-xs text-red-400">{analyzeError}</p>
                                                </div>
                                            )}
                                        </motion.div>
                                    )}

                                    {/* ── STEP 2: DETAILS ── */}
                                    {step === 'details' && (
                                        <motion.div
                                            key="details"
                                            initial={{ opacity: 0, x: 12 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -12 }}
                                            className="p-6 space-y-5"
                                        >
                                            {/* Style name */}
                                            <div>
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <label className="text-xs font-semibold text-white/60">Style name *</label>

                                                </div>
                                                <input
                                                    type="text"
                                                    value={name}
                                                    onChange={e => setName(e.target.value)}
                                                    placeholder="e.g. My Minimal Dark Style"
                                                    maxLength={80}
                                                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-base text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#FF2D87]/50 transition-colors"
                                                />
                                            </div>

                                            {/* AI description */}
                                            <div>
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <label className="text-xs font-semibold text-white/60">AI Style Description *</label>
                                                    <button
                                                        type="button"
                                                        onClick={() => { setStep('upload'); setAnalyzeError(''); }}
                                                        className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-400 transition-colors"
                                                    >
                                                        <RotateCcw className="w-2.5 h-2.5" />
                                                        Re-analyze
                                                    </button>
                                                </div>
                                                <div className="relative">
                                                    <textarea
                                                        value={description}
                                                        onChange={e => setDescription(e.target.value)}
                                                        placeholder="Describe the visual style…"
                                                        rows={4}
                                                        maxLength={400}
                                                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-base text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#FF2D87]/50 transition-colors resize-none leading-relaxed"
                                                    />
                                                    <div className="absolute bottom-2.5 right-3 text-xs text-zinc-700">
                                                        {description.length}/400
                                                    </div>
                                                </div>
                                                <p className="text-xs text-zinc-400 mt-1">This description is what the AI uses during image generation. You can edit it.</p>
                                            </div>

                                            {/* Tags */}
                                            <div>
                                                <label className="block text-xs font-semibold text-white/60 mb-1.5">Tags <span className="text-zinc-400 font-normal">(max 6)</span></label>
                                                <div className="flex flex-wrap gap-1.5 mb-2">
                                                    {tags.map(tag => (
                                                        <div key={tag} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FF2D87]/10 border border-[#FF2D87]/20">
                                                            <span className="text-xs text-[#FF2D87] font-medium">{tag}</span>
                                                            <button
                                                                type="button"
                                                                onClick={() => setTags(prev => prev.filter(t => t !== tag))}
                                                                className="text-[#FF2D87]/60 hover:text-[#FF2D87] transition-colors"
                                                            >
                                                                <X className="w-2.5 h-2.5" />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                                {tags.length < 6 && (
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="text"
                                                            value={tagInput}
                                                            onChange={e => setTagInput(e.target.value)}
                                                            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
                                                            placeholder="Add a tag…"
                                                            className="flex-1 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-base text-white placeholder:text-zinc-400 focus:outline-none focus:border-white/[0.15] transition-colors"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={handleAddTag}
                                                            className="px-3 py-2 rounded-lg bg-white/[0.06] border border-white/[0.08] text-xs text-zinc-400 hover:text-white transition-colors flex items-center gap-1"
                                                        >
                                                            <Tag className="w-3 h-3" />
                                                            Add
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Public / Private toggle */}
                                            <div>
                                                <label className="block text-xs font-semibold text-white/60 mb-2">Visibility</label>
                                                <div className="grid grid-cols-2 gap-2">
                                                    {[
                                                        { value: false, icon: Lock, label: 'Private', desc: 'Only visible to you' },
                                                        { value: true, icon: Globe, label: 'Public', desc: 'Shared with community' },
                                                    ].map(({ value, icon: Icon, label, desc }) => (
                                                        <button
                                                            key={label}
                                                            type="button"
                                                            onClick={() => setIsPublic(value)}
                                                            className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all ${isPublic === value
                                                                ? 'border-[#FF2D87]/40 bg-[#FF2D87]/[0.06]'
                                                                : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.12]'
                                                                }`}
                                                        >
                                                            <Icon className={`w-4 h-4 flex-shrink-0 ${isPublic === value ? 'text-[#FF2D87]' : 'text-zinc-500'}`} />
                                                            <div>
                                                                <p className={`text-xs font-semibold ${isPublic === value ? 'text-white' : 'text-zinc-400'}`}>{label}</p>
                                                                <p className="text-xs text-zinc-400">{desc}</p>
                                                            </div>
                                                            {isPublic === value && (
                                                                <div className="ml-auto w-4 h-4 rounded-full bg-[#FF2D87] flex items-center justify-center flex-shrink-0">
                                                                    <Check className="w-2.5 h-2.5 text-white" />
                                                                </div>
                                                            )}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Insufficient credits error */}
                                            {insufficientCredits && (
                                                <div className="flex items-start gap-3 px-4 py-3 bg-amber-500/[0.07] border border-amber-500/[0.2] rounded-xl">
                                                    <Zap className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs text-amber-300 font-semibold mb-0.5">Not enough credits</p>
                                                        <p className="text-xs text-amber-400/70">Creating a style costs {STYLE_CREDIT_COST} credits.</p>
                                                    </div>
                                                    <Link
                                                        href="/pricing#credit-packs"
                                                        onClick={onClose}
                                                        className="flex-shrink-0 text-xs font-bold text-amber-400 hover:text-amber-300 underline transition-colors"
                                                    >
                                                        Buy Credits
                                                    </Link>
                                                </div>
                                            )}

                                            {/* Save error */}
                                            {saveError && !insufficientCredits && (
                                                <div className="flex items-start gap-2 px-3 py-2.5 bg-red-500/[0.07] border border-red-500/[0.15] rounded-xl">
                                                    <AlertCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
                                                    <p className="text-xs text-red-400">{saveError}</p>
                                                </div>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* ── Footer ── */}
                            <div className="px-6 py-4 border-t border-white/[0.06] flex items-center justify-between gap-3 flex-shrink-0 bg-[#0e0e0e]">
                                {step === 'upload' ? (
                                    <>
                                        <div className="flex items-center gap-2">
                                            <p className="text-xs text-zinc-400">
                                                {images.length < MIN_IMAGES
                                                    ? `Upload ${MIN_IMAGES - images.length} more image${MIN_IMAGES - images.length !== 1 ? 's' : ''} to continue`
                                                    : !confirmed
                                                        ? 'Confirm rights to continue'
                                                        : `${images.length} image${images.length !== 1 ? 's' : ''} ready`
                                                }
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleAnalyze}
                                            disabled={!canAnalyze}
                                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${canAnalyze
                                                ? 'bg-[#FF2D87] text-white hover:bg-[#FF4D9E] shadow-lg shadow-[#FF2D87]/20 active:scale-95'
                                                : 'bg-white/[0.05] text-zinc-400 cursor-not-allowed'
                                                }`}
                                        >
                                            {analyzing ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Analyzing…
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-4 h-4" />
                                                    Analyze with AI
                                                    <ChevronRight className="w-3.5 h-3.5" />
                                                </>
                                            )}
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setStep('upload')}
                                            className="text-xs text-zinc-500 hover:text-white transition-colors"
                                        >
                                            ← Back
                                        </button>
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                onClick={handleSave}
                                                disabled={!canSave}
                                                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${canSave
                                                    ? 'bg-[#FF2D87] text-white hover:bg-[#FF4D9E] shadow-lg shadow-[#FF2D87]/20 active:scale-95'
                                                    : 'bg-white/[0.05] text-zinc-400 cursor-not-allowed'
                                                    }`}
                                            >
                                                {saving ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                        Saving…
                                                    </>
                                                ) : (
                                                    <>
                                                        <Check className="w-4 h-4" />
                                                        Save Style
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence><UpgradePopup isOpen={showPlanOptions} onClose={() => setShowPlanOptions(false)} feature="styles" openInNewTab /></>
    )
}
