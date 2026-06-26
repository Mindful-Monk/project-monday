"use client"
import React, { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from "framer-motion"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
} from "@/components/ui/form"
import Image from 'next/image'
import { X, Loader2, UploadCloud, Sparkle, Wand2 } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { useToast } from '@/context/ToastContext'
import { GeneratedImageDisplay } from '@/components/thumbnail-generate/GeneratedImageDisplay'
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
import { InsufficientCreditsMessage } from '@/components/InsufficientCreditsMessage'
import { SubscriptionExpiredMessage } from '@/components/SubscriptionExpiredMessage'
import { UpgradePopup } from '@/components/UpgradePopup'
import { GenerationErrorDisplay } from '@/components/thumbnail-generate/GenerationErrorDisplay'
import { useEnhanceJob } from '@/hooks/useEnhanceJob'
import { FreeUserWelcomeMessage } from '@/components/FreeUserWelcomeMessage'
import { imageUrlToBase64 } from '@/lib/imageUtils'

const formSchema = z.object({
    faceImage: z.string().min(3, "Please upload a thumbnail first"),
})

interface EnhanceTabContentProps {
    onUpgradeRequired?: () => void;
}

export const EnhanceTabContent: React.FC<EnhanceTabContentProps> = ({ onUpgradeRequired }) => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [generatedImageData, setGeneratedImageData] = useState<z.infer<typeof formSchema>>()
    const [isDragOver, setIsDragOver] = useState(false)
    const [IMAGE_GENERATION_COST] = useState(2)
    const [showCreditMessage, setShowCreditMessage] = useState(false)
    const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false)
    const [showUpgrade, setShowUpgrade] = useState(false)
    const [showWelcomeModal, setShowWelcomeModal] = useState(false)

    const fileInputRef = useRef<HTMLInputElement>(null)

    const { data: session, status } = useSession()
    const searchParams = useSearchParams()
    const toast = useToast()

    // Shared enhance hook — handles API call, polling, progress, errors
    const { isLoading, progress, errorInfo, resetError, submitEnhance } = useEnhanceJob({
        onSuccess: (imageUrl) => {
            setGeneratedOriginalImage(imageUrl)
            setGeneratedCompressedImage(imageUrl)
            toast.showSuccess("Image enhanced successfully!")
        },
    })

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            faceImage: "",
        },
    })

    useEffect(() => {
        const imgUrl = searchParams.get("img")
        if (imgUrl) {
            imageUrlToBase64(imgUrl).then((base64) => {
                if (base64) form.setValue("faceImage", base64)
            })
        }
    }, [searchParams, form])

    const handleImageUpload = (file: File) => {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
        if (!file || !allowedTypes.includes(file.type.toLowerCase())) {
            toast.showError(`${file.name}: Only JPG, PNG, WEBP allowed`)
            return
        }
        if (file.size > 10 * 1024 * 1024) {
            toast.showError(`${file.name}: Too large (>10MB)`)
            return
        }
        // Revoke previous Object URL if any
        const current = form.getValues('faceImage')
        if (current && current.startsWith('blob:')) URL.revokeObjectURL(current)
        // Use Object URL instead of base64 — avoids multi-MB strings in React state
        const objectUrl = URL.createObjectURL(file)
        form.setValue("faceImage", objectUrl)
    }

    const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(true) }
    const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(false) }
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation(); setIsDragOver(false)
        const file = e.dataTransfer.files[0]
        if (file) handleImageUpload(file)
    }

    // Helper: convert blob URL to base64 for API submission
    const blobUrlToBase64 = async (url: string): Promise<string> => {
        if (!url.startsWith('blob:')) return url
        const response = await fetch(url)
        const blob = await response.blob()
        return new Promise<string>((resolve) => {
            const reader = new FileReader()
            reader.onloadend = () => resolve(reader.result as string)
            reader.readAsDataURL(blob)
        })
    }

    async function onSubmit(data: z.infer<typeof formSchema>) {
        if (status !== "authenticated") return

        const userPlan = session?.user?.subscriptionPlan || 'Free'
        if (userPlan === 'Basic') {
            setShowUpgrade(true)
            return
        }

        if (session?.user.subscriptionStatus === 'expired') {
            setShowSubscriptionMessage(true)
            return
        }
        const totalCredits = (session?.user.credits || 0) + (session?.user.subscriptionCredits || 0)
        if (totalCredits < IMAGE_GENERATION_COST) {
            if (userPlan === 'Free') {
                if (onUpgradeRequired) {
                    onUpgradeRequired()
                } else {
                    setShowWelcomeModal(true)
                }
            } else {
                setShowCreditMessage(true)
            }
            return
        }

        setShowCreditMessage(false)
        // Clear previous results
        setGeneratedOriginalImage("")
        setGeneratedCompressedImage("")
        setGeneratedImageData(data)

        // Convert blob URL to base64 only at submission time
        const base64Image = await blobUrlToBase64(data.faceImage)
        await submitEnhance(base64Image)
    }

    const faceImage = form.watch("faceImage")

    return (
        <div>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className='bg-transparent space-y-6 p-4 md:p-6'>
                        {/* Image Upload / Preview */}
                        <div
                            className={`relative w-full rounded-2xl transition-all duration-300 group
                            ${!faceImage
                                    ? 'p-1.5 border-2 border-dashed bg-black/30 hover:bg-black/50'
                                    : 'p-1.5 bg-black/20 border border-white/[0.06]'}
                            ${isDragOver
                                    ? 'border-[#FF2D87]/60 bg-[#FF2D87]/5'
                                    : !faceImage ? 'border-white/[0.08] hover:border-white/20' : ''}
                        `}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                        >
                            {/* Full-area drag overlay */}
                            <AnimatePresence>
                                {isDragOver && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute inset-0 z-30 rounded-xl flex flex-col items-center justify-center bg-[#0d0d0d]/90 backdrop-blur-sm border-2 border-dashed border-[#FF2D87]/50"
                                    >
                                        <motion.div
                                            initial={{ scale: 0.8, y: 6 }}
                                            animate={{ scale: 1, y: 0 }}
                                            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                            className="flex flex-col items-center gap-3"
                                        >
                                            <div className="p-4 rounded-2xl bg-[#FF2D87]/15 border border-[#FF2D87]/30">
                                                <UploadCloud className="w-8 h-8 text-[#FF2D87]" />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-sm font-semibold text-white">Drop to upload</p>
                                                <p className="text-xs text-white/40 mt-0.5">JPG, PNG, WEBP up to 10MB</p>
                                            </div>
                                        </motion.div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {!faceImage ? (
                                <motion.div
                                    className="flex flex-col items-center justify-center py-14 cursor-pointer select-none"
                                    onClick={() => fileInputRef.current?.click()}
                                    whileHover={{ scale: 1.005 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <motion.div
                                        animate={isDragOver ? { scale: 1.15, rotate: -3 } : { scale: 1, rotate: 0 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                        className={`mb-4 p-4 rounded-2xl border transition-colors duration-300
                                        ${isDragOver
                                                ? 'bg-[#FF2D87]/10 border-[#FF2D87]/30'
                                                : 'bg-zinc-800/50 border-white/5 group-hover:bg-zinc-800 group-hover:border-white/10'}`}
                                    >
                                        <UploadCloud className={`w-7 h-7 transition-colors duration-300 ${isDragOver ? 'text-[#FF2D87]' : 'text-slate-400 group-hover:text-slate-300'}`} />
                                    </motion.div>
                                    <h3 className="text-sm font-semibold text-white mb-1">Upload your thumbnail</h3>
                                    <p className="text-slate-500 text-xs">
                                        Drag & drop or{' '}
                                        <span >browse files</span>
                                    </p>
                                    <p className="text-slate-600 text-[10px] mt-1.5">JPG, PNG, WEBP · Max 10MB</p>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/jpg,image/png,image/webp"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0]
                                            if (file) handleImageUpload(file)
                                        }}
                                    />
                                </motion.div>
                            ) : (
                                <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
                                    <Image src={faceImage} alt="Main preview" fill sizes="(max-width: 896px) 100vw, 896px" className="object-contain" unoptimized={faceImage.startsWith('blob:')} />
                                    <button
                                        type="button"
                                        onClick={(e) => { e.preventDefault(); form.setValue("faceImage", "") }}
                                        className="absolute top-3 right-3 bg-black/60 hover:bg-red-500/80 text-white p-1.5 rounded-full backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 border border-white/10"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            )}
                        </div>


                        {/* Enhance Button */}
                        <AnimatePresence>
                            <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 12 }}
                                className="flex justify-center"
                            >
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className={`flex items-center justify-center gap-2.5 px-8 py-3 rounded-2xl font-bold text-sm transition-all duration-300 ${isLoading
                                        ? 'bg-zinc-800 text-gray-500 cursor-not-allowed'
                                        : 'bg-[#FF2D87] text-white shadow-lg shadow-[#FF2D87]/30 hover:shadow-[#FF2D87]/50 hover:scale-105 active:scale-95'
                                        }`}
                                >
                                    {isLoading ? (
                                        <><Loader2 className="w-4 h-4 animate-spin" /><span>Enhancing…</span></>
                                    ) : (
                                        <><Wand2 className="w-4 h-4" /><span>Enhance</span></>
                                    )}
                                    <div className="flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-xs font-bold bg-black/15">
                                        <Sparkle className="w-3 h-3 fill-current" /> {IMAGE_GENERATION_COST}
                                    </div>
                                </button>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </form>
            </Form>

            {/* Loading */}
            {isLoading && (
                <div className='my-12 flex items-center justify-center'>
                    <div className='w-full max-w-2xl'>
                        <GeneratingImageAnimation loading={isLoading} aspectRatio="16:9" progress={progress} />
                    </div>
                </div>
            )}

            {/* Error Display */}
            {!isLoading && errorInfo && (
                <AnimatePresence>
                    <GenerationErrorDisplay
                        message={errorInfo.message}
                        isRetrying={false}
                        variant={errorInfo.variant || 'error'}
                        onRetry={errorInfo.canRetry ? () => {
                            resetError()
                            form.handleSubmit(onSubmit)()
                        } : undefined}
                        onDismiss={() => resetError()}
                    />
                </AnimatePresence>
            )}

            <SubscriptionExpiredMessage isOpen={showSubscriptionMessage} onClose={() => setShowSubscriptionMessage(false)} />
            <InsufficientCreditsMessage isOpen={showCreditMessage} onClose={() => setShowCreditMessage(false)} />
            <FreeUserWelcomeMessage isOpen={showWelcomeModal} onClose={() => setShowWelcomeModal(false)} />

            <UpgradePopup
                isOpen={showUpgrade}
                onClose={() => setShowUpgrade(false)}
                title="Unlock Image Enhancer"
                description="Upscaling and enhancing thumbnails is available on Plus and Pro plans."
            />

            <GeneratedImageDisplay
                isLoading={isLoading}
                generatedCompressedImage={generatedCompressedImage}
                generatedOriginalImage={generatedOriginalImage}
                generatedImageData={generatedImageData as any}
            />
        </div>
    )
}
