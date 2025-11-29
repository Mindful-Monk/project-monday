"use client"
import Sidebar from '@/components/Sidebar'
import React, { useState, useEffect, Suspense } from 'react'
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
import { ArrowDownToLine, Sparkles, UploadIcon, X, Zap, Wand2, ArrowRight, } from 'lucide-react'
import axios from 'axios'
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { useSession } from 'next-auth/react'
import formatTimestamp from '@/lib/formatTimestamp'
import ExploreImages from '@/components/ExploreImages'
import Link from 'next/link'
import handleDownload from '@/lib/handleDownload'
import EnhanceImagePopup from '@/components/EnhanceImagePopup'
import { useSearchParams } from 'next/navigation'
import { useToast } from '@/context/ToastContext'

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
    const [formData, setFormData] = useState<z.infer<typeof formSchema>>()
    const [generatedImageData, setGeneratedImageData] = useState<z.infer<typeof formSchema>>()
    const [progress, setProgress] = useState(0);
    const [isDragOver, setIsDragOver] = useState(false)
    const [IMAGE_GENERATION_COST, setIMAGE_GENERATION_COST] = useState(1)
    const [uploadErrors, setUploadErrors] = useState<UploadError[]>([]);
    const [showCreditMessage, setShowCreditMessage] = useState(false)

    const toast = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            faceImage: "",
        },
    })

    const { data: session, status, update } = useSession()
    const credits = session?.user.credits
    const searchParams = useSearchParams()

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

    async function onSubmit(data: z.infer<typeof formSchema>) {

        if (!(status === "authenticated")) {
            return;
        }

        if (!session?.user.credits || session?.user.credits < ((IMAGE_GENERATION_COST) || 1)) {
            setShowCreditMessage(true)
            return
        }

        setProgress(0)
        setIsLoading(true)
        setFormData(data)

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
            const uploadedImgUrl = res.data.res
            const { originalImageUrl, compressedImageUrl } = uploadedImgUrl

            const category = null
            const imageData = null
            const type = "thumbnail-enhance"

            const saveResponse = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/api/saveImgToDB`,
                {
                    uploadedImgUrl,
                    imageData,
                    category,
                    type
                }
            );

            if (!saveResponse.data?.success) {
                console.log("Internal server error")
                return
            }

            await update()
            setGeneratedImageData(data)
            setGeneratedOriginalImage(originalImageUrl)
            setGeneratedCompressedImage(compressedImageUrl)

        } catch (error: any) {
            console.error('Mobile Error:', error.response?.data || error.message);
            const message =
                axios.isAxiosError(error)
                    ? error.response?.data?.message || error.message
                    : 'Internal server error. Please try again.';
            toast.showError(message);
        } finally {
            clearInterval(interval);
            await new Promise((resolve) => setTimeout(resolve, 400));
            setProgress(100);
            setIsLoading(false);
        }
    }

    // const AspectRatioOption = ({ ratio, label, isSelected, onClick }: any) => (
    //     <div
    //         className={`flex flex-col items-center gap-3 cursor-pointer transition-all duration-300 hover:scale-110 ${isSelected ? "opacity-100" : "opacity-60 hover:opacity-90"
    //             }`}
    //         onClick={onClick}
    //     >
    //         <div
    //             className={`border-2 transition-all duration-300 rounded-lg p-2 ${isSelected
    //                 ? "border-blue-500 bg-blue-500/20 shadow-lg shadow-blue-500/30"
    //                 : "dark:border-gray-500 border-gray-300 hover:border-gray-400 dark:hover:border-gray-400"
    //                 }`}
    //         >
    //             {ratio === "9:16" && (
    //                 <div className={`w-4 h-6 rounded-sm ${isSelected ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
    //             )}
    //             {ratio === "1:1" && (
    //                 <div className={`w-5 h-5 rounded-sm ${isSelected ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
    //             )}
    //             {ratio === "16:9" && (
    //                 <div className={`w-6 h-4 rounded-sm ${isSelected ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
    //             )}
    //         </div>
    //         <span className={`text-sm font-medium transition-colors ${isSelected ? 'text-blue-400' : 'dark:text-gray-300 text-gray-600'
    //             }`}>
    //             {label}
    //         </span>
    //     </div>
    // );

    // const QualityOption = ({ value, label, isSelected, onClick, cost, icon }: any) => (
    //     <div
    //         className={`relative flex flex-col items-center gap-2 cursor-pointer transition-all duration-300 transform hover:scale-105 ${isSelected ? "opacity-100" : "opacity-70 hover:opacity-90"
    //             }`}
    //         onClick={onClick}
    //     >
    //         <div
    //             className={`relative border-2 rounded-xl p-3 transition-all duration-300 backdrop-blur-sm min-w-[80px] ${isSelected
    //                 ? "border-blue-500 bg-blue-500/20 shadow-xl ring-2 ring-blue-500/20"
    //                 : "border-gray-500/50 bg-gray-300/30 dark:bg-gray-700/30 hover:border-gray-400 hover:bg-gray-200/50 dark:hover:bg-gray-700/50"
    //                 }`}
    //         >
    //             <div className="flex flex-col text-xs items-center gap-1">
    //                 <div className={`transition-colors ${isSelected ? "text-blue-500 dark:text-white" : "text-gray-600 dark:text-gray-400"}`}>
    //                     {label}
    //                 </div>
    //             </div>
    //         </div>
    //     </div>
    // );

    return (
        <div className='relative bg-white dark:bg-black min-h-screen'>
            <Sidebar>
                <div className='relative min-h-screen'>

                    {/* Header */}
                    <div className='flex mx-6 py-3 justify-between items-center relative z-10'>
                        <Breadcrumb className='hidden md:block'>
                            <BreadcrumbList>
                                <BreadcrumbItem>
                                    <BreadcrumbLink href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                                        Dashboard
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator className="text-gray-400 dark:text-gray-600" />
                                <BreadcrumbItem>
                                    <BreadcrumbLink href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                                        Thumbnail
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator className="text-gray-400 dark:text-gray-600" />
                                <BreadcrumbItem>
                                    <BreadcrumbPage className="text-gray-900 dark:text-white font-semibold">Enhance</BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>

                        <Link
                            href="/"
                            className="flex items-center md:hidden ml-7 gap-1 group transition-transform duration-200 hover:scale-105"
                            aria-label="NeamX - Go to homepage"
                        >
                            <h1 className="text-xl font-extrabold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
                                Neam
                            </h1>
                            <div className="relative">
                                <Image
                                    className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 transition-transform duration-200 group-hover:rotate-12"
                                    width={40}
                                    height={40}
                                    src="/logo.webp"
                                    alt="NeamX logo"
                                    priority
                                />
                                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                            </div>
                        </Link>

                        <Link href='/pricing'>
                            <button className='group relative overflow-hidden bg-gradient-to-br from-blue-700 to-blue-600  transition-all duration-300 text-white md:py-3 md:px-5 py-2 px-3 text-xs md:text-sm md:rounded-2xl rounded-xl flex items-center gap-3 shadow-lg hover:shadow-xl hover:scale-105 '>
                                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                <div className='flex items-center gap-2'>
                                    <Sparkles className="md:w-4 md:h-4 w-3 h-3" />
                                    <span className='font-semibold'>{session?.user.credits || 0}</span>
                                </div>
                                <div className='w-px h-4 bg-white/30'></div>
                                <span className='font-medium'>Buy Credits</span>
                            </button>
                        </Link>

                    </div>

                    <div className='relative z-10 mx-6'>

                        {/* Main Title */}
                        <div className="text-center my-12">
                            <h1 className='text-3xl mt-5 md:text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent mb-4'>
                                Enhance Thumbnail
                            </h1>
                            <p className="md:text-lg text-sm text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                                Not happy with your thumbnail? Upload it, and let AI work its magic
                            </p>
                        </div>

                        {/* Enhanced main form container */}
                        <div className='top-6 z-40 max-w-4xl mx-auto mb-12'>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                    <div className='relative group'>
                                        <div className='relative bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-3xl p-8 shadow-2xl'>
                                            {/* Upload section */}
                                            <div>
                                                {/* Main upload area - takes 2 columns on large screens */}
                                                <div className='lg:col-span-2'>
                                                    <FormField
                                                        control={form.control}
                                                        name="faceImage"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormControl>
                                                                    <div
                                                                        className={`relative border-2 h-full border-dashed rounded-2xl p-6 transition-all duration-500 group ${field.value
                                                                            ? 'border-blue-400 bg-blue-500/10 shadow-2xl shadow-blue-500/20'
                                                                            : isDragOver
                                                                                ? 'border-blue-400 bg-blue-500/10 shadow-2xl shadow-blue-500/20 scale-[1.02]'
                                                                                : 'border-gray-400/50 dark:border-gray-500/50 bg-gray-200/20 dark:bg-gray-800/20 hover:border-gray-500 dark:hover:border-gray-400 hover:bg-gray-200/30 dark:hover:bg-gray-800/30'
                                                                            }`}
                                                                        onDragOver={(e) => {
                                                                            e.preventDefault();
                                                                            setIsDragOver(true);
                                                                        }}
                                                                        onDragLeave={(e) => {
                                                                            e.preventDefault();
                                                                            setIsDragOver(false);
                                                                        }}
                                                                        onDrop={(e) => {
                                                                            e.preventDefault();
                                                                            setIsDragOver(false);
                                                                            setUploadErrors([]);

                                                                            const file = e.dataTransfer.files[0];
                                                                            if (!file) return;

                                                                            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

                                                                            if (!allowedTypes.includes(file.type.toLowerCase())) {
                                                                                setUploadErrors([{
                                                                                    title: "Invalid Image Format",
                                                                                    message: `${file.name} must be JPEG, PNG, or WebP format`
                                                                                }]);
                                                                                return;
                                                                            }

                                                                            if (file.size > 10 * 1024 * 1024) {
                                                                                setUploadErrors([{
                                                                                    title: "File too large",
                                                                                    message: `${file.name} is too large. Maximum size is 10MB`
                                                                                }]);
                                                                                return;
                                                                            }

                                                                            const reader = new FileReader();
                                                                            reader.onload = (event) => {
                                                                                const imageValue = event.target?.result as string | null;
                                                                                field.onChange(imageValue);
                                                                            };
                                                                            reader.onerror = () => {
                                                                                setUploadErrors([{
                                                                                    message: `Failed to read ${file.name}`
                                                                                }]);
                                                                            };
                                                                            reader.readAsDataURL(file);
                                                                        }}
                                                                    >
                                                                        {field.value ? (
                                                                            <div className="relative w-full h-72 flex items-center justify-center rounded-xl overflow-hidden">
                                                                                <Image
                                                                                    src={field.value}
                                                                                    alt="Thumbnail preview"
                                                                                    layout="fill"
                                                                                    objectFit="contain"
                                                                                    className="rounded-xl"
                                                                                />
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={(e) => {
                                                                                        e.preventDefault();
                                                                                        e.stopPropagation();
                                                                                        field.onChange("");
                                                                                    }}
                                                                                    className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 transition-all duration-300 hover:scale-110 shadow-xl z-10"
                                                                                >
                                                                                    <X size={18} />
                                                                                </button>
                                                                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/20 rounded-xl"></div>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="flex flex-col items-center justify-center h-72 text-center">
                                                                                <div className={`mb-8 p-6 rounded-3xl transition-all duration-500 ${isDragOver
                                                                                    ? 'bg-blue-500/20 scale-110'
                                                                                    : 'bg-gray-300/30 dark:bg-gray-700/30 group-hover:bg-gray-300/50 dark:group-hover:bg-gray-700/50'
                                                                                    }`}>
                                                                                    <UploadIcon className={`md:w-16 md:h-16 w-8 h-8 transition-all duration-500 ${isDragOver ? 'text-blue-400 animate-bounce' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'
                                                                                        }`} />
                                                                                </div>
                                                                                <p className="text-lg text-gray-700 dark:text-gray-300 mb-6 font-medium">
                                                                                    Drag & drop your thumbnail or choose file
                                                                                </p>
                                                                                <p className="text-sm text-gray-500 dark:text-gray-500 mb-6">
                                                                                    Supports JPG, PNG, WebP up to 10MB
                                                                                </p>
                                                                                <label htmlFor="face-upload" className="cursor-pointer group/btn">
                                                                                    <div className="dark:bg-zinc-400/10 bg-zinc-400 text-white/80 px-8 py-4 rounded-xl font-semibold transition-all duration-300 hover:scale-105 shadow-xl text-lg">
                                                                                        Choose File
                                                                                    </div>
                                                                                    <input
                                                                                        id="face-upload"
                                                                                        type="file"
                                                                                        accept="image/jpeg,image/jpg,image/png,image/webp"
                                                                                        className="hidden"
                                                                                        onChange={(e) => {
                                                                                            setUploadErrors([]);
                                                                                            const file = e.target.files?.[0];
                                                                                            if (!file) return;

                                                                                            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

                                                                                            if (!allowedTypes.includes(file.type.toLowerCase())) {
                                                                                                setUploadErrors([{
                                                                                                    title: "Invalid Image Format",
                                                                                                    message: `${file.name} must be JPEG, PNG, or WebP format`
                                                                                                }]);
                                                                                                return;
                                                                                            }

                                                                                            if (file.size > 10 * 1024 * 1024) {
                                                                                                setUploadErrors([{
                                                                                                    title: "File too large",
                                                                                                    message: `${file.name} is too large. Maximum size is 10MB`
                                                                                                }]);
                                                                                                return;
                                                                                            }

                                                                                            const reader = new FileReader();
                                                                                            reader.onload = (event) => {
                                                                                                field.onChange(event.target?.result);
                                                                                            };
                                                                                            reader.onerror = () => {
                                                                                                setUploadErrors([{
                                                                                                    message: `Failed to read ${file.name}`
                                                                                                }]);
                                                                                            };
                                                                                            reader.readAsDataURL(file);
                                                                                        }}
                                                                                    />
                                                                                </label>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </FormControl>
                                                                {uploadErrors.length > 0 && (
                                                                    <div className="mt-2 space-y-1">
                                                                        {uploadErrors.map((error, index) => (
                                                                            <p key={index} className="text-sm font-medium text-red-500 dark:text-red-400">
                                                                                {error.message}
                                                                            </p>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>

                                                {/* Options Bar */}
                                                <div className='flex flex-wrap gap-3 justify-between mx-auto w-full mt-5 items-center'>
                                                    {/* <div className='flex flex-wrap gap-5'> */}

                                                    {/* Aspect Ratio */}
                                                    {/* <Popover>
                                                            <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                                                                <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                                    <Crop className="w-4 h-4" />
                                                                    <span className='hidden sm:block'>{form.watch("aspectRatio") || "16:9"}</span>
                                                                    {(form.watch("aspectRatio") !== "16:9" ) && (
                                                                    <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                                                                )}
                                                                </div>
                                                            </PopoverTrigger>
                                                            <PopoverContent className='w-[300px] p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                                                                <FormField
                                                                    control={form.control}
                                                                    name="aspectRatio"
                                                                    render={({ field }) => (
                                                                        <FormItem>
                                                                            <div>
                                                                                <FormLabel className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                                                                                    <Crop className="w-4 h-4" />
                                                                                    Aspect Ratio
                                                                                </FormLabel>
                                                                                <div className="flex justify-center gap-8">
                                                                                    {[
                                                                                        ["16:9", "16:9"],
                                                                                        ["1:1", "1:1"],
                                                                                        ["9:16", "9:16"],
                                                                                    ].map(([ratio, label]) => (
                                                                                        <div key={ratio} onClick={() => field.onChange(ratio)}>
                                                                                            <AspectRatioOption
                                                                                                ratio={ratio}
                                                                                                label={label}
                                                                                                isSelected={field.value === ratio}
                                                                                            />
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                            <FormMessage />
                                                                        </FormItem>
                                                                    )}
                                                                />
                                                            </PopoverContent>
                                                        </Popover> */}

                                                    {/* Quality Selection */}
                                                    {/* <Popover>
                                                            <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                                                                <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                                    <Settings2 className="w-4 h-4" />
                                                                    <span className='hidden sm:block'>Quality</span>
                                                                    {(form.watch("quality") !== "standard" ) && (
                                                                    <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                                                                )}
                                                                </div>
                                                            </PopoverTrigger>
                                                            <PopoverContent className='w-[300px] p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl max-h-[80vh] md:overflow-y-auto overflow-y-scroll'>

                                                                <FormField
                                                                    control={form.control}
                                                                    name="quality"
                                                                    render={({ field }) => (
                                                                        <FormItem>
                                                                            <div>
                                                                                <FormLabel className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                                                                                <Settings2 className="w-4 h-4" />
                                                                                    Quality
                                                                                </FormLabel>
                                                                                <div className="flex justify-center gap-8">
                                                                                    <div onClick={() => {
                                                                                        field.onChange("standard")
                                                                                        setIMAGE_GENERATION_COST(3);
                                                                                    }}>
                                                                                        <QualityOption
                                                                                            value="standard"
                                                                                            label="Standard"
                                                                                            cost="3"
                                                                                            icon={<Star className="w-5 h-5" />}
                                                                                            isSelected={field.value === "standard"}
                                                                                        />
                                                                                    </div>
                                                                                    <div onClick={() => {
                                                                                        field.onChange("high")
                                                                                        setIMAGE_GENERATION_COST(6)
                                                                                    }}>
                                                                                        <QualityOption
                                                                                            value="high"
                                                                                            label="High"
                                                                                            cost="6"
                                                                                            icon={<Crown className="w-5 h-5" />}
                                                                                            isSelected={field.value === "high"}
                                                                                        />
                                                                                    </div>

                                                                                </div>
                                                                            </div>
                                                                            <FormMessage />
                                                                        </FormItem>
                                                                    )}
                                                                />

                                                            </PopoverContent>
                                                        </Popover>

                                                    </div> */}
                                                    {/* Enhanced Generate Button */}
                                                    <button
                                                        disabled={isLoading ||
                                                            (session?.user.credits! < 0)}
                                                        className={`w-full mt-3 group relative overflow-hidden py-5 px-6 rounded-2xl text-white font-bold text-lg transition-all duration-300 ${isLoading || (session?.user.credits! < 0)
                                                            ? 'opacity-50 cursor-not-allowed bg-gray-500 dark:bg-gray-700'
                                                            : 'bg-blue-700 shadow-2xl hover:scale-105 active:scale-95'
                                                            }`}
                                                        type="submit"
                                                    >
                                                        <div className='flex justify-center items-center gap-3'>
                                                            <Wand2 className="w-6 h-6" />
                                                            <span>Enhance</span>
                                                            <div className='flex gap-1 items-center text-sm opacity-90 bg-white/20 px-3 py-1 rounded-lg backdrop-blur-sm'>
                                                                <Sparkles className="w-4 h-4" />
                                                                1
                                                            </div>
                                                        </div>
                                                        {!isLoading && (
                                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                            </Form>
                        </div>

                        {/* Loading Animation */}
                        {isLoading && (
                            <div className='mt-16 flex justify-center'>
                                <div className='w-full max-w-3xl'>
                                    <GeneratingImageAnimation loading={isLoading} aspectRatio="16:9" progress={progress} />
                                </div>
                            </div>
                        )}

                        {/* Error Messages */}
                        {showCreditMessage && (
                            <div className='my-6 max-w-4xl mx-auto'>
                                <div className='bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 dark:from-purple-950/30 dark:via-blue-950/30 dark:to-indigo-950/30 border-2 border-purple-200 dark:border-purple-800 rounded-2xl p-6 shadow-lg relative overflow-hidden'>
                                    {/* Decorative background element */}
                                    <div className='absolute top-0 right-0 w-32 h-32 bg-purple-200 dark:bg-purple-800 rounded-full blur-3xl opacity-20 -mr-16 -mt-16'></div>

                                    <div className='flex items-start gap-4 relative'>
                                        {/* Icon */}
                                        <div className='flex-shrink-0 w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md'>
                                            <Zap className='w-6 h-6 text-white fill-white' />
                                        </div>

                                        {/* Content */}
                                        <div className='flex-1'>
                                            <div className='flex items-center gap-2 mb-2'>
                                                <h4 className='text-gray-900 dark:text-white font-semibold text-lg'>
                                                    Add Credits to Enhance Thumbnails
                                                </h4>
                                            </div>

                                            <p className='text-gray-700 dark:text-gray-300 text-sm mb-4 leading-relaxed'>
                                                Your next viral thumbnail is just one click away. Add credits and start creating now.
                                            </p>

                                            {/* CTA Button */}
                                            <Link href='/pricing'>
                                                <button className='group bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-medium px-5 py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-xl flex items-center gap-2 text-sm'>
                                                    Get Credits
                                                    <ArrowRight className='w-4 h-4 group-hover:translate-x-1 transition-transform' />
                                                </button>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Enhanced Generated Image Result */}
                        {(!isLoading && generatedCompressedImage.length > 1) && (
                            <motion.div
                                className='mt-16'
                                initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }}
                                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                                transition={{
                                    duration: 0.8,
                                    ease: [0.22, 1, 0.36, 1], // Custom easeOutQuint
                                    delay: 0.2
                                }}
                            >
                                <div className='max-w-3xl mx-auto'>
                                    <div className='relative'>
                                        <div className='absolute inset-0 bg-gradient-to-br from-green-500/20 via-emerald-500/20 to-teal-500/20 rounded-3xl blur-xl'></div>
                                        <div className='relative bg-white/50 dark:bg-gray-900/50 backdrop-blur-3xl border border-gray-300/40 dark:border-gray-600/40 rounded-3xl p-8 shadow-2xl'>
                                            <div className='flex items-center gap-3 mb-6'>
                                                <div className='p-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl'>
                                                    <Sparkles className='w-5 h-5 text-green-400' />
                                                </div>
                                                <h3 className='text-xl font-semibold text-gray-900 dark:text-white'>Enhanced Result</h3>
                                            </div>
                                            <div className='aspect-[16/9] w-full relative rounded-2xl overflow-hidden shadow-2xl'>
                                                <EnhanceImagePopup
                                                    thumbnailSrc={generatedCompressedImage}
                                                    fullImageSrc={generatedCompressedImage}
                                                    createdDate={formatTimestamp(Date.now())}
                                                    downloadLink={generatedOriginalImage}
                                                />
                                            </div>
                                            <div className='flex justify-end mt-6'>
                                                <button
                                                    className='flex items-center gap-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 transition-all duration-300 text-white px-6 py-3 rounded-xl font-semibold hover:scale-105 shadow-xl hover:shadow-green-500/30'
                                                    onClick={() => handleDownload(generatedOriginalImage)}
                                                >
                                                    <ArrowDownToLine className="w-5 h-5" />
                                                    Download
                                                </button>
                                            </div>
                                        </div>

                                        {/* Flash effect on reveal */}
                                        <motion.div
                                            className="absolute inset-0 bg-white pointer-events-none rounded-3xl"
                                            initial={{ opacity: 1 }}
                                            animate={{ opacity: 0 }}
                                            transition={{ duration: 0.5, ease: "easeOut" }}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Enhanced Explore Images Section */}
                        <div className='mt-64'>
                            <div className="text-center mb-12">
                                <h2 className="md:text-3xl text-base font-bold text-gray-600  dark:text-gray-400 mb-4">
                                    Community
                                </h2>
                            </div>
                            <ExploreImages />
                        </div>
                    </div>
                </div>
            </Sidebar>
        </div>
    )
}



// Loading fallback component
const LoadingFallback = () => (
    <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
);

// Main Page component with Suspense wrapper
const Page = () => {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <EnhancePageContent />
        </Suspense>
    );
};

export default Page;