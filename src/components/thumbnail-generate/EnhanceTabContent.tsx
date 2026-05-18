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
import axios from 'axios'
import { checkJobStatus } from '@/lib/api/thumbnailGenerateApi'
import { useSession } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { useToast } from '@/context/ToastContext'
import { GeneratedImageDisplay } from '@/components/thumbnail-generate/GeneratedImageDisplay'
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
import { InsufficientCreditsMessage } from '@/components/InsufficientCreditsMessage'
import { SubscriptionExpiredMessage } from '@/components/SubscriptionExpiredMessage'
import { UpgradePopup } from '@/components/UpgradePopup'

const formSchema = z.object({
    faceImage: z.string().min(3, "Please upload a thumbnail first"),
})

export const EnhanceTabContent = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [generatedImageData, setGeneratedImageData] = useState<any>()
    const [progress, setProgress] = useState(0)
    const [isDragOver, setIsDragOver] = useState(false)
    const [IMAGE_GENERATION_COST] = useState(2)
    const [showCreditMessage, setShowCreditMessage] = useState(false)
    const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false)
    const [showUpgrade, setShowUpgrade] = useState(false)

    const fileInputRef = useRef<HTMLInputElement>(null)

    const { data: session, status, update } = useSession()
    const searchParams = useSearchParams()
    const toast = useToast()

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
                form.setValue("faceImage", base64)
            })
        }
    }, [searchParams, form])

    async function imageUrlToBase64(imgUrl: string) {
        const response = await fetch(imgUrl)
        const blob = await response.blob()
        return new Promise<string>((resolve, reject) => {
            const reader = new FileReader()
            reader.onloadend = () => resolve(reader.result as string)
            reader.onerror = reject
            reader.readAsDataURL(blob)
        })
    }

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
        const reader = new FileReader()
        reader.onload = (event) => {
            const result = event.target?.result as string
            form.setValue("faceImage", result)
        }
        reader.readAsDataURL(file)
    }

    const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(true) }
    const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(false) }
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation(); setIsDragOver(false)
        const file = e.dataTransfer.files[0]
        if (file) handleImageUpload(file)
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
            setShowCreditMessage(true)
            return
        }

        setShowCreditMessage(false)
        setProgress(0)
        setIsLoading(true)

        const interval = setInterval(() => {
            setProgress((prev) => {
                let newProgress = prev + 1
                if (newProgress >= 100) { clearInterval(interval); return 100 }
                return newProgress
            })
        }, 600)

        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/enhanceImage`, { data })

            if (res.data.jobId) {
                const jobId = res.data.jobId
                const pollInterval = setInterval(async () => {
                    try {
                        const statusRes = await checkJobStatus(jobId)
                        if (statusRes.status === "completed") {
                            clearInterval(pollInterval)
                            clearInterval(interval)
                            await update()
                            if (statusRes.image) {
                                setGeneratedImageData(data)
                                setGeneratedOriginalImage(statusRes.image.url)
                                setGeneratedCompressedImage(statusRes.image.compressedUrl || statusRes.image.url)
                            }
                            setProgress(100)
                            setIsLoading(false)
                        } else if (statusRes.status === "failed") {
                            clearInterval(pollInterval)
                            clearInterval(interval)
                            setIsLoading(false)
                            toast.showError("Image enhancement failed")
                        }
                    } catch (err) {
                        clearInterval(pollInterval)
                        clearInterval(interval)
                        setIsLoading(false)
                        toast.showError("Failed to check status")
                    }
                }, 2000)
                return
            }

            // Fallback sync
            const uploadedImgUrl = res.data.res
            const { originalImageUrl, compressedImageUrl } = uploadedImgUrl
            await update()
            setGeneratedImageData(data)
            setGeneratedOriginalImage(originalImageUrl)
            setGeneratedCompressedImage(compressedImageUrl)
            clearInterval(interval)
            setProgress(100)
            setIsLoading(false)
        } catch (error: any) {
            const message = axios.isAxiosError(error)
                ? error.response?.data?.message || error.message
                : 'Internal server error. Please try again.'
            toast.showError(message)
            clearInterval(interval)
            setIsLoading(false)
        }
    }

    const faceImage = form.watch("faceImage")

    return (
        <div>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Image Upload / Preview */}
                    <div className={`relative w-full rounded-2xl backdrop-blur-xl p-1.5 transition-all duration-300 group
                        ${!faceImage
                        ? 'border-2 border-dashed border-white/10 bg-zinc-900/50 hover:bg-zinc-900/80 hover:border-[#FF2D87]/30'
                        : 'bg-zinc-900/80 border border-white/10'}`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        {!faceImage ? (
                            <div className="flex flex-col items-center justify-center py-16 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                <div className={`mb-4 p-4 rounded-full bg-zinc-800/50 border border-white/5 transition-transform duration-500 ${isDragOver ? 'scale-110 bg-[#FF2D87]/10 border-[#FF2D87]/30' : 'group-hover:scale-105'}`}>
                                    <UploadCloud className={`w-8 h-8 ${isDragOver ? 'text-[#FF2D87]' : 'text-slate-400'}`} />
                                </div>
                                <h3 className="text-base font-bold text-white mb-1">Upload Thumbnail</h3>
                                <p className="text-slate-500 text-xs">Drag & drop or click to browse</p>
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
                            </div>
                        ) : (
                            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
                                <Image src={faceImage} alt="Main preview" fill className="object-contain" />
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
                        {faceImage && (
                            <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 12 }}
                                className="flex justify-center"
                            >
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className={`flex items-center justify-center gap-2.5 px-8 py-3 rounded-2xl font-bold text-sm transition-all duration-300 ${
                                        isLoading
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
                        )}
                    </AnimatePresence>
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

            {showSubscriptionMessage && <SubscriptionExpiredMessage />}
            {showCreditMessage && <InsufficientCreditsMessage />}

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
                generatedImageData={generatedImageData}
            />
        </div>
    )
}
