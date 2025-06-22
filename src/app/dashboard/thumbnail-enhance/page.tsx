"use client"
import Sidebar from '@/components/Sidebar'
import React, { useState } from 'react'
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import Image from 'next/image'
import { ArrowDownToLine, Sparkles, UploadIcon, X, Zap, ImageIcon, Wand2, Star, Crown } from 'lucide-react'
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

const formSchema = z.object({
    faceImage: z.string().min(3, "Please upload a thumbnail first"),
    aspectRatio: z.string(),
    quality: z.string()
})

const page = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<z.infer<typeof formSchema>>()
    const [generatedImageData, setGeneratedImageData] = useState<z.infer<typeof formSchema>>()
    const [progress, setProgress] = useState(0);
    const [isDragOver, setIsDragOver] = useState(false)
    const [IMAGE_GENERATION_COST, setIMAGE_GENERATION_COST] = useState(3)

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            faceImage: "",
            aspectRatio: "16:9",
            quality: "standard"
        },
    })

    const { data: session, status, update } = useSession()
    const currentPlan = session?.user.subscriptionType
    const userAuthenticated = status
    const credits = session?.user.credits
    
    async function onSubmit(data: z.infer<typeof formSchema>) {

        let afterInterval;
        if (data.quality === "high") {
            afterInterval = 1200
        } else {
            afterInterval = 900
        }

        if (!session?.user.credits || session?.user.credits <= IMAGE_GENERATION_COST) {
            return;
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
        }, afterInterval);

        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/enhanceImage`, { data })
            const uploadedImgUrl = res.data.res
            const { originalImageUrl, compressedImageUrl } = uploadedImgUrl

            const saveResponse = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/api/saveEnhanceImgToDB`,
                {
                    uploadedImgUrl,
                    IMAGE_GENERATION_COST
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

        } catch (error) {
            console.error(error)
        } finally {
            clearInterval(interval);
            await new Promise((resolve) => setTimeout(resolve, 400));
            setProgress(100);
            setIsLoading(false);
        }
    }

    const AspectRatioOption = ({ ratio, label, isSelected, onClick }: any) => (
        <div
            className={`flex flex-col items-center gap-2 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                isSelected ? "opacity-100" : "opacity-70 hover:opacity-90"
            }`}
            onClick={onClick}
        >
            <div
                className={`border-2 rounded-xl p-2 transition-all duration-300 backdrop-blur-sm ${
                    isSelected
                        ? "border-blue-400 bg-blue-500/20 shadow-xl shadow-blue-500/30 ring-2 ring-blue-400/20"
                        : "border-gray-500/50 bg-gray-300/30 dark:bg-gray-700/30 hover:border-gray-400 hover:bg-gray-200/50 dark:hover:bg-gray-700/50"
                }`}
            >
                {ratio === "9:16" && <div className="w-4 h-5 bg-gradient-to-b from-blue-400 to-purple-500 rounded-sm shadow-lg"></div>}
                {ratio === "1:1" && <div className="w-4 h-4 bg-gradient-to-br from-blue-400 to-purple-500 rounded-sm shadow-lg"></div>}
                {ratio === "16:9" && <div className="w-5 h-3 bg-gradient-to-r from-blue-400 to-purple-500 rounded-sm shadow-lg"></div>}
            </div>
            <span className={`text-xs font-medium transition-colors ${
                isSelected ? "text-blue-500 dark:text-blue-300" : "text-gray-600 dark:text-gray-400"
            }`}>{label}</span>
        </div>
    );

    const QualityOption = ({ value, label, isSelected, onClick, cost, icon }: any) => (
        <div
            className={`relative flex flex-col items-center gap-2 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                isSelected ? "opacity-100" : "opacity-70 hover:opacity-90"
            }`}
            onClick={onClick}
        >
            <div
                className={`relative border-2 rounded-xl p-3 transition-all duration-300 backdrop-blur-sm min-w-[80px] ${
                    isSelected
                        ? "border-purple-400 bg-purple-500/20 shadow-xl shadow-purple-500/30 ring-2 ring-purple-400/20"
                        : "border-gray-500/50 bg-gray-300/30 dark:bg-gray-700/30 hover:border-gray-400 hover:bg-gray-200/50 dark:hover:bg-gray-700/50"
                }`}
            >
                <div className="flex flex-col text-xs items-center gap-1">
                    <div className={`transition-colors ${isSelected ? "text-purple-500 dark:text-purple-300" : "text-gray-600 dark:text-gray-400"}`}>
                        {label}
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className='relative bg-white dark:bg-black min-h-screen'>
            <Sidebar>
                <div className='relative min-h-screen w-screen'>
                    {/* Enhanced animated background */}
                    <div className="fixed inset-0 overflow-hidden pointer-events-none">
                        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-blue-500/8 to-purple-500/8 rounded-full blur-3xl animate-pulse"></div>
                        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-purple-500/8 to-pink-500/8 rounded-full blur-3xl animate-pulse delay-1000"></div>
                        <div className="absolute top-1/4 left-1/4 w-1/3 h-1/3 bg-gradient-to-r from-cyan-500/5 to-teal-500/5 rounded-full blur-2xl animate-pulse delay-500"></div>
                    </div>

                    {/* Header */}
                    <div className='flex mx-6 py-6 pt-4 justify-between items-center relative z-10'>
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

                        <div className='md:hidden'></div>

                        <Link href='/pricing'>
                            <button className='group text-xs md:text-sm relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 hover:from-blue-500 hover:via-blue-600 hover:to-purple-600 transition-all duration-300 text-white py-3 px-6 rounded-2xl flex items-center gap-3 shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-105 backdrop-blur-sm border border-blue-500/30'>
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 animate-pulse" />
                                    <span className='font-semibold'>{session?.user.credits}</span>
                                </div>
                                <div className='h-4 w-px bg-white/30'></div>
                                <span className='font-medium'>Upgrade</span>
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                            </button>
                        </Link>
                    </div>

                    <div className='relative z-10 mx-6'>
                        {/* Enhanced plan notification */}
                        {credits! < 2 && (
                            <div className='mb-8'>
                                <div className='relative max-w-2xl mx-auto'>
                                    <div className='absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-xl'></div>
                                    <div className='relative bg-white/60 dark:bg-gray-900/60 backdrop-blur-3xl border border-gray-300/40 dark:border-gray-600/40 rounded-3xl p-6 text-center shadow-2xl'>
                                        <div className='flex items-center justify-center gap-3 mb-3'>
                                            <div className='p-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl'>
                                                <Zap className='w-5 h-5 text-yellow-400' />
                                            </div>
                                            <span className='text-lg font-semibold text-gray-900 dark:text-white'>Buy Credits</span>
                                        </div>
                                        <p className='text-gray-700 dark:text-gray-300 mb-4'>
                                            You need credits to get started
                                        </p>
                                        <Link href='/pricing' className='inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all duration-300 text-white px-6 py-3 rounded-xl font-medium hover:scale-105 shadow-lg'>
                                            <Sparkles className='w-4 h-4' />
                                            View Plans
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Enhanced main title */}
                        <div className='text-center mb-12'>
                            <div className='inline-flex items-center gap-3 mb-6'>
                                <div className='p-4 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl backdrop-blur-sm border border-blue-500/30 shadow-xl'>
                                    <Wand2 className='w-10 h-10 text-blue-400' />
                                </div>
                            </div>
                            <h1 className='text-5xl md:text-7xl font-bold bg-gradient-to-br from-gray-900 via-blue-600 to-purple-600 dark:from-white dark:via-blue-100 dark:to-purple-200 bg-clip-text text-transparent mb-6 leading-tight'>
                                Enhance Thumbnail
                            </h1>
                            <p className='text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed'>
                                Transform your thumbnails with NeamX enhancement technology
                            </p>
                        </div>

                        {/* Enhanced main form container */}
                        <div className='top-6 z-40 max-w-4xl mx-auto mb-12'>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                    <div className='relative'>
                                        {/* Enhanced glassmorphism with stronger effects */}
                                        <div className='absolute inset-0 bg-gradient-to-br from-white/15 via-white/5 to-white/10 dark:from-white/15 dark:via-white/5 dark:to-white/10 rounded-3xl blur-xl'></div>
                                        <div className='absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-pink-500/5 rounded-3xl'></div>
                                        <div className='relative bg-white/80 dark:bg-gray-900/40 backdrop-blur-3xl border border-gray-300/30 dark:border-gray-500/30 rounded-3xl p-8 shadow-2xl shadow-black/10 dark:shadow-black/50'>

                                            {/* Upload section */}
                                            <div className='grid grid-cols-1 lg:grid-cols-3 gap-8 items-start'>
                                                {/* Main upload area - takes 2 columns on large screens */}
                                                <div className='lg:col-span-2'>
                                                    <FormField
                                                        control={form.control}
                                                        name="faceImage"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <div className="flex items-center gap-3 mb-6">
                                                                    <ImageIcon className="w-6 h-6 text-blue-400" />
                                                                    <FormLabel className="text-xl font-semibold text-gray-900 dark:text-white">
                                                                        Upload Thumbnail to Enhance
                                                                    </FormLabel>
                                                                </div>
                                                                <FormControl>
                                                                    <div
                                                                        className={`relative border-2 h-full border-dashed rounded-2xl p-6 transition-all duration-500 group ${
                                                                            field.value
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
                                                                            const file = e.dataTransfer.files[0];
                                                                            if (file && file.type.startsWith('image/')) {
                                                                                const reader = new FileReader();
                                                                                reader.onload = (event) => {
                                                                                    const imageValue = event.target?.result as string | null;
                                                                                    field.onChange(imageValue);
                                                                                };
                                                                                reader.readAsDataURL(file);
                                                                            }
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
                                                                                <div className={`mb-8 p-6 rounded-3xl transition-all duration-500 ${
                                                                                    isDragOver
                                                                                        ? 'bg-blue-500/20 scale-110'
                                                                                        : 'bg-gray-300/30 dark:bg-gray-700/30 group-hover:bg-gray-300/50 dark:group-hover:bg-gray-700/50'
                                                                                }`}>
                                                                                    <UploadIcon className={`w-16 h-16 transition-all duration-500 ${
                                                                                        isDragOver ? 'text-blue-400 animate-bounce' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'
                                                                                    }`} />
                                                                                </div>
                                                                                <p className="text-lg text-gray-700 dark:text-gray-300 mb-6 font-medium">
                                                                                    Drag & drop your thumbnail or click to browse
                                                                                </p>
                                                                                <p className="text-sm text-gray-500 dark:text-gray-500 mb-6">
                                                                                    Supports JPG, PNG, WebP up to 10MB
                                                                                </p>
                                                                                <label htmlFor="face-upload" className="cursor-pointer group/btn">
                                                                                    <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 hover:from-blue-500 hover:via-blue-600 hover:to-purple-600 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 hover:scale-105 shadow-xl hover:shadow-blue-500/30 text-lg">
                                                                                        Choose File
                                                                                    </div>
                                                                                    <input
                                                                                        id="face-upload"
                                                                                        type="file"
                                                                                        accept="image/*"
                                                                                        className="hidden"
                                                                                        onChange={(e) => {
                                                                                            const file = e.target.files?.[0];
                                                                                            if (file) {
                                                                                                const reader = new FileReader();
                                                                                                reader.onload = (event) => {
                                                                                                    field.onChange(event.target?.result);
                                                                                                };
                                                                                                reader.readAsDataURL(file);
                                                                                            }
                                                                                        }}
                                                                                    />
                                                                                </label>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>

                                                {/* Enhanced sidebar with controls */}
                                                <div className='space-y-6'>
                                                    {/* Aspect Ratio */}
                                                    <FormField
                                                        control={form.control}
                                                        name="aspectRatio"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <div className="bg-gray-200/40 dark:bg-gray-800/40 backdrop-blur-sm rounded-2xl p-5 border border-gray-300/40 dark:border-gray-600/40 shadow-xl">
                                                                    <FormLabel className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                                                                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                                                        Aspect Ratio
                                                                    </FormLabel>
                                                                    <div className="flex justify-center gap-4">
                                                                        {[
                                                                            ["16:9", "Landscape"],
                                                                            ["1:1", "Square"],
                                                                            ["9:16", "Portrait"],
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

                                                    {/* Quality Selection */}
                                                    <FormField
                                                        control={form.control}
                                                        name="quality"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <div className="bg-gray-200/40 dark:bg-gray-800/40 backdrop-blur-sm rounded-2xl p-5 border border-gray-300/40 dark:border-gray-600/40 shadow-xl">
                                                                    <FormLabel className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                                                                        <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                                                                        Quality
                                                                    </FormLabel>
                                                                    <div className="flex justify-center gap-4">
                                                                        <div onClick={() =>{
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

                                                    {/* Enhanced Generate Button */}
                                                    <button
                                                        disabled={!session?.user.credits || session?.user.credits! < IMAGE_GENERATION_COST || isLoading}
                                                        className={`w-full group relative overflow-hidden py-5 px-6 rounded-2xl text-white font-bold text-lg transition-all duration-300 ${
                                                            !session?.user.credits || session?.user.credits! < IMAGE_GENERATION_COST || isLoading
                                                                ? 'opacity-50 cursor-not-allowed bg-gray-500 dark:bg-gray-700'
                                                                : 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-500 hover:via-purple-500 hover:to-pink-500 shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105 active:scale-95'
                                                        }`}
                                                        type="submit"
                                                    >
                                                        <div className='flex justify-center items-center gap-3'>
                                                            <Wand2 className="w-6 h-6" />
                                                            <span>Enhance</span>
                                                            <div className='flex gap-1 items-center text-sm bg-white/20 px-3 py-1 rounded-lg backdrop-blur-sm'>
                                                                <Sparkles className="w-4 h-4" />
                                                                <span>{form.watch("quality") === "high" ? "6" : "3"}</span>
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

                        {/* Enhanced Generated Image Result */}
                        {(!isLoading && generatedCompressedImage.length > 1) && (
                            <div className='mt-16'>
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
                                                    Download HD
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Enhanced Explore Images Section */}
                        <div className='mt-24 mx-auto'>
                            <div className='text-center mb-12'>
                                <h2 className='text-3xl md:text-4xl font-bold bg-gradient-to-r from-gray-900 via-gray-700 to-gray-600 dark:from-white dark:via-gray-200 dark:to-gray-400 bg-clip-text text-transparent mb-4'>
                                    Explore Gallery
                                </h2>
                                <p className='text-gray-600 dark:text-gray-400 text-lg'>
                                    Discover amazing enhanced thumbnails created by our community
                                </p>
                            </div>
                            <ExploreImages />
                        </div>
                    </div>
                </div>
            </Sidebar>
        </div>
    )
}

export default page