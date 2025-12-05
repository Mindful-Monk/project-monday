"use client"
import React, { Suspense, useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from "framer-motion"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form"
import Image from 'next/image'
import { Sparkles, UploadIcon, X, Plus, Zap, Loader2, UploadCloud, ArrowRight, CreditCard, ArrowDown, Sparkle, Wand2 } from 'lucide-react'
import axios from 'axios'
import { checkJobStatus } from '@/lib/api/thumbnailGenerateApi'
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useToast } from '@/context/ToastContext'
import Sidebar from '@/components/Sidebar'
import { GeneratedImageDisplay } from '@/components/thumbnail-generate/GeneratedImageDisplay'
import { InsufficientCreditsMessage } from '@/components/InsufficientCreditsMessage'

const formSchema = z.object({
    faceImage: z.string().min(3, "Please upload a thumbnail first"),
})

type UploadError = {
    title?: string;
    message: string;
};

const EnhancePageContent = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [isLoading, setIsLoading] = useState(false);
    const [generatedImageData, setGeneratedImageData] = useState<any>()
    const [progress, setProgress] = useState(0);
    const [isDragOver, setIsDragOver] = useState(false)
    const [IMAGE_GENERATION_COST, setIMAGE_GENERATION_COST] = useState(2)
    const [uploadErrors, setUploadErrors] = useState<UploadError[]>([]);
    const [showCreditMessage, setShowCreditMessage] = useState(false)

    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data: session, status, update } = useSession()
    const searchParams = useSearchParams()
    const toast = useToast();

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
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

        if (!file || !allowedTypes.includes(file.type.toLowerCase())) {
            toast.showError(`${file.name}: Only JPG, PNG, WEBP allowed`);
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            toast.showError(`${file.name}: Too large (>10MB)`);
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const result = event.target?.result as string;
            form.setValue("faceImage", result);
        };
        reader.readAsDataURL(file);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        const file = e.dataTransfer.files[0];
        if (file) {
            handleImageUpload(file);
        }
    };

    async function onSubmit(data: z.infer<typeof formSchema>) {

        if (!(status === "authenticated")) {
            return;
        }

        if (!session?.user.credits || session?.user.credits < IMAGE_GENERATION_COST) {
            setShowCreditMessage(true)
            return
        }

        setShowCreditMessage(false)
        setProgress(0)
        setIsLoading(true)
        setUploadErrors([]);

        const interval = setInterval(() => {
            setProgress((prev) => {
                let newProgress = prev + 1;
                if (newProgress >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return newProgress;
            });
        }, 600);

        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/enhanceImage`, { data })

            if (res.data.jobId) {
                const jobId = res.data.jobId;

                // Poll for status
                const pollInterval = setInterval(async () => {
                    try {
                        const statusRes = await checkJobStatus(jobId);

                        if (statusRes.status === "completed") {
                            clearInterval(pollInterval);
                            clearInterval(interval);

                            await update(); // Update credits

                            if (statusRes.image) {
                                setGeneratedImageData(data);
                                setGeneratedOriginalImage(statusRes.image.url);
                                setGeneratedCompressedImage(statusRes.image.compressedUrl || statusRes.image.url);
                            }

                            setProgress(100);
                            setIsLoading(false);

                        } else if (statusRes.status === "failed") {
                            clearInterval(pollInterval);
                            clearInterval(interval);
                            setIsLoading(false);
                            toast.showError("Image enhancement failed");
                        }
                    } catch (err) {
                        console.error("Polling error", err);
                        clearInterval(pollInterval);
                        clearInterval(interval);
                        setIsLoading(false);
                        toast.showError("Failed to check status");
                    }
                }, 2000);

                return;
            }

            // Fallback for sync response (should not happen with new API)
            const uploadedImgUrl = res.data.res
            const { originalImageUrl, compressedImageUrl } = uploadedImgUrl

            // ... (rest of sync logic removed as API is now async)
            await update()
            setGeneratedImageData(data)
            setGeneratedOriginalImage(originalImageUrl)
            setGeneratedCompressedImage(compressedImageUrl)

            clearInterval(interval);
            setProgress(100);
            setIsLoading(false);

        } catch (error: any) {
            console.error('Mobile Error:', error.response?.data || error.message);
            const message =
                axios.isAxiosError(error)
                    ? error.response?.data?.message || error.message
                    : 'Internal server error. Please try again.';
            toast.showError(message);

            clearInterval(interval);
            setIsLoading(false);
        }
    }

    const faceImage = form.watch("faceImage");

    return (
        <div className='relative text-sm min-h-screen w-screen'>
            <Sidebar>
                <div className='relative mb-20 min-h-screen'>
                    {/* Header */}
                    <div className=' flex h-16 items-center justify-between px-4 md:px-8 '>
                        <div className="flex items-center gap-4">
                            <Link
                                href="/"
                                className="flex items-center md:hidden gap-2 group"
                                aria-label="NeamX Home"
                            >
                                <div className="relative w-8 h-8 flex items-center justify-center bg-zinc-900 rounded-lg border border-white/10 group-hover:border-purple-500/50 transition-colors">
                                    <Image
                                        className="w-5 h-5 object-contain opacity-90"
                                        width={20}
                                        height={20}
                                        src="/logo.webp"
                                        alt="Logo"
                                        priority
                                    />
                                </div>
                                <span className="font-bold text-lg tracking-tight text-white">NeamX</span>
                            </Link>
                        </div>

                        <Link href='/pricing'>
                            <button className='group flex items-center gap-0 bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-purple-500/30 rounded-full p-1 pl-4 transition-all duration-300 shadow-lg shadow-black/50'>
                                <div className='flex items-center gap-2 mr-3'>
                                    <div className="relative">
                                        <Sparkle className="w-3.5 h-3.5 text-purple-400" />
                                        <div className="absolute inset-0 bg-purple-500 blur-sm opacity-40 animate-pulse" />
                                    </div>
                                    <div className="flex flex-col items-start leading-none">
                                        <span className='font-bold text-sm text-white tabular-nums tracking-tight'>
                                            {session?.user.credits || 0}
                                        </span>
                                    </div>
                                </div>
                                <div className='flex items-center gap-1.5 bg-white/20 hover:bg-white/30 border border-white/5 px-3 py-1.5 rounded-full transition-colors'>
                                    <span className='text-[10px] font-bold uppercase tracking-wider text-zinc-200 group-hover:text-white transition-colors'>
                                        Add
                                    </span>
                                    <Plus className="w-3 h-3 text-zinc-200 group-hover:text-purple-400 transition-colors" />
                                </div>
                            </button>
                        </Link>
                    </div>

                    <div className='md:mx-6 mx-3 relative'>
                        <div className="text-center my-12 mb-20 ">
                            <h2 className="text-3xl md:text-4xl font-bold tracking-tighter mb-2">
                                Enhance Thumbnail
                            </h2>
                        </div>

                        {/* Main Content Area */}
                        <div className='max-w-3xl mx-auto'>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                                    {/* 1. Main Image Display / Upload Area */}
                                    <div className={`relative w-full max-w-3xl mx-auto rounded-[24px] backdrop-blur-xl shadow-2xl shadow-purple-900/20 p-1.5 transition-all duration-300 group
                      ${!faceImage
                                            ? 'border-2 border-dashed border-white/10 bg-zinc-900/50 hover:bg-zinc-900/80 hover:border-purple-500/50'
                                            : 'bg-gradient-to-b from-zinc-800/80 to-zinc-900/80 border border-white/10 backdrop-blur-xl shadow-2xl'}
                    `}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                    >
                                        {!faceImage ? (
                                            // Empty State - Upload
                                            <div className="flex flex-col items-center justify-center py-30 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                                <div className={`mb-6 p-5 rounded-full bg-zinc-800/50 border border-white/5 transition-transform duration-500 ${isDragOver ? 'scale-110 bg-purple-500/20 border-purple-500/50' : 'group-hover:scale-105'}`}>
                                                    <UploadCloud className={`w-10 h-10 ${isDragOver ? 'text-purple-400' : 'text-slate-400'}`} />
                                                </div>
                                                <h3 className="text-xl font-bold text-white mb-2">Upload Thumbnail</h3>
                                                <p className="text-slate-400 text-sm">Drag & drop or click to browse</p>
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept="image/jpeg,image/jpg,image/png,image/webp"
                                                    className="hidden"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) handleImageUpload(file);
                                                    }}
                                                />
                                            </div>
                                        ) : (
                                            // Filled State - Preview
                                            <div className="relative w-full aspect-video rounded-[20px] overflow-hidden bg-black shadow-inner">
                                                <Image
                                                    src={faceImage}
                                                    alt="Main preview"
                                                    fill
                                                    className="object-contain"
                                                />


                                                {/* Remove Button */}
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        form.setValue("faceImage", "");
                                                    }}
                                                    className="absolute top-4 right-4 bg-black/60 hover:bg-red-500/80 text-white p-2 rounded-full backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 border border-white/10 z-10"
                                                >
                                                    <X size={18} />
                                                </button>

                                            </div>)}
                                    </div>

                                    {/* 2. Enhance Button (Only show if image uploaded) */}
                                    <AnimatePresence>
                                        {faceImage && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: 20 }}
                                                className="relative z-30 flex flex-col items-center"
                                            >
                                                {/* Connector Line */}
                                                <div className="h-8 w-0.5 bg-gradient-to-b from-zinc-500/30 to-zinc-900/10 mt-2" />

                                                <div className="relative w-full max-w-md">
                                                    <button
                                                        type="submit"
                                                        disabled={isLoading}
                                                        className={`
                                w-full flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300
                                ${isLoading
                                                                ? 'bg-zinc-800 text-gray-500 cursor-not-allowed'
                                                                : 'bg-[#8B5CF6] hover:to-blue-500 shadow-lg shadow-purple-500/30 text-white hover:shadow-purple-500/50 hover:scale-105'
                                                            }
                              `}
                                                    >
                                                        {isLoading ? (
                                                            <>
                                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                                <span>Enhancing...</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Wand2 className="w-5 h-5" />
                                                                <span>Enhance</span>
                                                            </>
                                                        )}
                                                        <div className={`flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-sm font-bold ${isLoading ? 'bg-black/5' : 'bg-black/10 text-white'}`}>
                                                            <Sparkle className="w-3.5 h-3.5 fill-current" /> {IMAGE_GENERATION_COST}
                                                        </div>
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                </form>
                            </Form>
                        </div>

                        {/* Loading Animation */}
                        {isLoading && (
                            <div className='my-16 flex items-center justify-center'>
                                <div className='w-full max-w-2xl'>
                                    <GeneratingImageAnimation
                                        loading={isLoading}
                                        aspectRatio="16:9"
                                        progress={progress}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Error Messages (Premium Style) */}
                        {showCreditMessage && (
                            <InsufficientCreditsMessage />
                        )}

                        {/* Generated Image Result */}
                        <GeneratedImageDisplay
                            isLoading={isLoading}
                            generatedCompressedImage={generatedCompressedImage}
                            generatedOriginalImage={generatedOriginalImage}
                            generatedImageData={generatedImageData}
                        />

                    </div>
                </div>
            </Sidebar>
        </div>
    )
}

const LoadingFallback = () => (
    <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
    </div>
);

const Page = () => {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <EnhancePageContent />
        </Suspense>
    );
};

export default Page;