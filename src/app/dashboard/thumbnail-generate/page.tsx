"use client"
import Sidebar from '@/components/Sidebar'
import React, { useEffect, useState } from 'react'
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import Image from 'next/image'
import { ArrowDownToLine, ArrowUpFromLine, Crop, Ellipsis, Images, SmilePlus, Sparkle, Sparkles, TextIcon, UploadIcon, X, Zap, Wand2, ImageIcon, Palette, User, Settings } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import axios from 'axios'
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
import Explore from '@/components/Explore'
import ImagePopupGeneratedImage from '@/components/ImagePopupGeneratedImage'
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
import { useToast } from '@/context/ToastContext'

const page = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<z.infer<typeof formSchema>>()
    const [generatedImageData, setGeneratedImageData] = useState<z.infer<typeof formSchema>>()
    const [progress, setProgress] = useState(0);
    const [IMAGE_GENERATION_COST, setIMAGE_GENERATION_COST] = useState(2)
    const [MODEL_VERSION, setMODEL_VERSION] = useState("V1")
    const [showBetaFeatures, setShowBetaFeatures] = useState(false)
    const toast = useToast();

    const formSchema = z.object({
        videoTitle: z.string().min(3, "Video title must be at least 3 characters.").max(170, "Video title must not be more than 170 characters."),
        includeText: z.string().optional(),
        textOnThumbnail: z.string().max(70, "Text must not be more than 70 characters.").optional(),
        includePerson: z.string().optional(),
        faceImage: z.string().nullable().optional(),
        style: z.string(),
        aspectRatio: z.string(),
        customInstructions: z.string().max(1000, "Video title must not be more than 170 characters.").optional(),
        modelVersion: z.string(),
        cost: z.number()
    })

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            videoTitle: "",
            includeText: "auto",
            textOnThumbnail: "",
            includePerson: "auto",
            style: "auto",
            aspectRatio: "16:9",
            customInstructions: "",
            modelVersion:"V1",
            cost: IMAGE_GENERATION_COST || 2
        },
    })

    const { data: session, status, update } = useSession()
    const currentPlan = session?.user.subscriptionType
    const userAuthenticated = status
    const credits = session?.user.credits

    async function onSubmit(data: z.infer<typeof formSchema>) {
        if (!session?.user.credits || session?.user.credits <= 0) {
            return;
        }
        setProgress(0)
        setIsLoading(true)
        setFormData(data)

        let afterInterval;
        if (data.faceImage === null || data.faceImage === undefined) {
            afterInterval = 450;
            setIMAGE_GENERATION_COST(IMAGE_GENERATION_COST)
        } else {
            afterInterval = 1000;
            setIMAGE_GENERATION_COST(3)
        }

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
            const res = MODEL_VERSION === "V2"
              ? await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/generateImageV2`, { data })
              : await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/generateImage`, { data });

            const uploadedImgUrl = res?.data.res
            const gptData = data

            const saveResponse = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/api/saveImgToDB`,
                {
                    uploadedImgUrl,
                    gptData,
                }
            );

            if (!saveResponse.data?.success) {
                console.log("Internal server error")
                return
            }

            await update()

            const { originalImageUrl, compressedImageUrl } = uploadedImgUrl

            setGeneratedImageData(data)
            setGeneratedOriginalImage(originalImageUrl)
            setGeneratedCompressedImage(compressedImageUrl)

        } catch (error) {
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

    const TextOption = ({ value, label, isSelected, onClick }: any) => {
        return (
            <div
                className={`flex items-center justify-center p-3 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 ${
                    isSelected 
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                        : 'dark:bg-gray-800/60 bg-gray-100 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700/80'
                }`}
                onClick={onClick}
            >
                <div className="text-sm font-medium">{label}</div>
            </div>
        );
    };

    const StyleOption = ({ style, img, label, isSelected, onClick }: any) => {
        return (
            <div
                className={`relative flex flex-col m-1 items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 group`}
                onClick={onClick}
            >
                <div
                    className={`w-32 h-fit rounded-xl overflow-hidden mb-3 transition-all duration-300 ${
                        isSelected 
                            ? 'ring-2 ring-blue-500 shadow-xl shadow-blue-500/30' 
                            : 'hover:ring-2 hover:ring-gray-400 hover:shadow-lg'
                    }`}
                >
                    <div className="w-full h-full dark:bg-gray-800 bg-gray-100 relative overflow-hidden">
                        <img src={img} height={720} width={1080} alt="" className="transition-transform duration-300 group-hover:scale-110" />
                        {isSelected && (
                            <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                                <div className="bg-white rounded-full p-1">
                                    <Sparkles className="w-4 h-4 text-blue-500" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                <div className={`text-sm font-medium transition-colors ${isSelected ? 'text-blue-400' : 'text-gray-600 dark:text-gray-300'}`}>
                    {label}
                </div>
            </div>
        );
    };

    const PersonOption = ({ value, label, isSelected, onClick }: any) => {
        return (
            <div
                className={`flex items-center justify-center p-3 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 ${
                    isSelected 
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                        : 'dark:bg-gray-800/60 bg-gray-100 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700/80'
                }`}
                onClick={onClick}
            >
                <div className="text-sm font-medium">{label}</div>
            </div>
        );
    };

    const AspectRatioOption = ({ ratio, label, isSelected, onClick }: any) => (
        <div
            className={`flex flex-col items-center gap-3 cursor-pointer transition-all duration-300 hover:scale-110 ${
                isSelected ? "opacity-100" : "opacity-60 hover:opacity-90"
            }`}
            onClick={onClick}
        >
            <div
                className={`border-2 transition-all duration-300 rounded-lg p-2 ${
                    isSelected 
                        ? "border-blue-500 bg-blue-500/20 shadow-lg shadow-blue-500/30" 
                        : "dark:border-gray-500 border-gray-300 hover:border-gray-400 dark:hover:border-gray-400"
                }`}
            >
                {ratio === "9:16" && (
                    <div className={`w-4 h-6 rounded-sm ${isSelected ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
                )}
                {ratio === "1:1" && (
                    <div className={`w-5 h-5 rounded-sm ${isSelected ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
                )}
                {ratio === "16:9" && (
                    <div className={`w-6 h-4 rounded-sm ${isSelected ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
                )}
            </div>
            <span className={`text-sm font-medium transition-colors ${
                isSelected ? 'text-blue-400' : 'dark:text-gray-300 text-gray-600'
            }`}>
                {label}
            </span>
        </div>
    );

    const ModelVersionOption = ({ value, label, isSelected, onClick }: any) => (
        <div
            className={`relative flex flex-col items-center gap-3 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                isSelected ? "opacity-100" : "opacity-70 hover:opacity-90"
            }`}
            onClick={onClick}
        >
            <div
                className={`relative border-2 rounded-xl p-4 transition-all duration-300 backdrop-blur-sm min-w-[90px] ${
                    isSelected
                        ? "border-purple-400 bg-gradient-to-br from-purple-500/20 to-blue-500/20 shadow-xl shadow-purple-500/30 ring-2 ring-purple-400/20"
                        : "border-gray-500/50 bg-gray-700/30 hover:border-gray-400 hover:bg-gray-700/50"
                }`}
            >
                <div className="flex flex-col text-sm items-center gap-2">
                    <div className={`font-bold transition-colors ${isSelected ? "text-purple-300" : "text-gray-400"}`}>
                        {label === "V1" ? "V1" : "V2"}
                    </div>
                    {label === "V2" && (
                        <div className="text-xs bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent font-medium">
                            Beta
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    function recalculateCost({ modelVersion, faceImage }: { modelVersion: string, faceImage: string | null | undefined}) {
        const isV2 = modelVersion === "V2";
        const hasFace = faceImage && faceImage.length > 0;
        const newCost = isV2 || hasFace ? 3 : 2;
        setIMAGE_GENERATION_COST(newCost);
    }

    useEffect(() => {
        recalculateCost({
            modelVersion: form.watch("modelVersion"),
            faceImage: form.watch("faceImage"),
        });
    }, [form.watch("modelVersion"), form.watch("faceImage")]);

    async function handleclick() {
        toast.showSuccess('Image generated successfully! 🎉');
    }

    return (
        <Sidebar>
            <div className='relative text-sm min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950'>
                {/* Header */}
                <div className='flex mx-6 py-6 justify-between items-center backdrop-blur-sm'>
                    <div className="flex items-center gap-4">
                        <div className="hidden md:block">
                            <Breadcrumb>
                                <BreadcrumbList>
                                    <BreadcrumbItem>
                                        <BreadcrumbLink href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
                                            Dashboard
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator />
                                    <BreadcrumbItem>
                                        <BreadcrumbLink href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
                                            Thumbnail
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator />
                                    <BreadcrumbItem>
                                        <BreadcrumbPage className="text-gray-900 dark:text-white font-medium">Generate</BreadcrumbPage>
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                        </div>
                        <div className="md:hidden flex items-center gap-2">
                            <ImageIcon className="w-5 h-5 text-blue-600" />
                            <span className="font-semibold text-gray-900 dark:text-white">Generate</span>
                        </div>
                    </div>
                    
                    <Link href='/pricing'>
                        <button className='group relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-500 hover:via-purple-500 hover:to-blue-600 transition-all duration-300 text-white py-3 px-6 rounded-2xl flex items-center gap-3 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20'>
                            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                            <div className='flex items-center gap-2'>
                                <Sparkles className="w-4 h-4" />
                                <span className='font-semibold'>{session?.user.credits || 0}</span>
                            </div>
                            <div className='w-px h-4 bg-white/30'></div>
                            <span className='font-medium'>Upgrade</span>
                        </button>
                    </Link>
                </div>

                <div className='mx-6 relative'>
                    {/* Low Credits Warning */}
                    {credits! < 2 && (
                        <div className='mb-8'>
                            <div className='relative max-w-2xl mx-auto'>
                                <div className='absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-xl'></div>
                                <div className='relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-3xl border border-gray-200/50 dark:border-gray-700/50 rounded-3xl p-8 text-center shadow-2xl'>
                                    <div className='flex items-center justify-center gap-3 mb-4'>
                                        <div className='p-3 bg-gradient-to-r from-yellow-400/20 to-orange-500/20 rounded-2xl'>
                                            <Zap className='w-6 h-6 text-yellow-500' />
                                        </div>
                                        <span className='text-xl font-bold text-gray-900 dark:text-white'>Buy Credits</span>
                                    </div>
                                    <p className='text-gray-600 dark:text-gray-300 mb-6 text-lg'>
                                        You need credits to get started with AI thumbnail generation
                                    </p>
                                    <Link href='/pricing' className='inline-flex items-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all duration-300 text-white px-8 py-4 rounded-2xl font-semibold hover:scale-105 shadow-lg hover:shadow-xl'>
                                        <Sparkles className='w-5 h-5' />
                                        View Plans
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Main Title */}
                    <div className="text-center mb-12">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <div className="p-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl">
                                <Wand2 className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                        <h1 className='text-5xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent mb-4'>
                            Generate Thumbnail
                        </h1>
                        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                            Create stunning YouTube thumbnails with AI in seconds
                        </p>
                    </div>

                    {/* Form Container */}
                    <div className='max-w-4xl mx-auto'>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                <div className='relative group'>
                                    <div className='absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-300'></div>
                                    <div className='relative bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-3xl p-8 shadow-2xl'>
                                        {/* Video Title Input */}
                                        <FormField
                                            control={form.control}
                                            name="videoTitle"
                                            render={({ field }) => (
                                                <FormItem className="mb-8">
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Input
                                                                placeholder="Enter your video title..."
                                                                {...field}
                                                                className="text-xl font-medium bg-transparent border-0 ring-0 shadow-none outline-none focus:ring-0 focus:border-0 focus:shadow-none px-0 py-6 placeholder:text-gray-400"
                                                            />
                                                            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-30"></div>
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        {/* Options Bar */}
                                        <div className='flex flex-wrap gap-3 justify-between items-center'>
                                            <div className='flex flex-wrap gap-2'>
                                                {/* Text Popup */}
                                                <Popover>
                                                    <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                                                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/10 to-blue-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                                        <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                            <TextIcon className="w-4 h-4" />
                                                            <span className='hidden sm:block'>Text</span>
                                                        </div>
                                                    </PopoverTrigger>
                                                    <PopoverContent className='w-[400px] p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                                                        <FormField
                                                            control={form.control}
                                                            name="includeText"
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                                                        <TextIcon className="w-4 h-4" />
                                                                        Text on Thumbnail
                                                                    </FormLabel>
                                                                    <div className="grid grid-cols-3 gap-3 mt-4">
                                                                        {[
                                                                            ["auto", "Auto"],
                                                                            ["yes", "Yes"],
                                                                            ["no", "No"],
                                                                        ].map(([value, label]) => (
                                                                            <TextOption
                                                                                key={value}
                                                                                value={value}
                                                                                label={label}
                                                                                isSelected={field.value === value}
                                                                                onClick={() => field.onChange(value)}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                        <FormField
                                                            control={form.control}
                                                            name="textOnThumbnail"
                                                            render={({ field }) => (
                                                                <FormItem className="mt-6">
                                                                    <FormControl>
                                                                        <Input
                                                                            className='h-12 rounded-xl border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800'
                                                                            placeholder="Custom text for thumbnail..."
                                                                            {...field}
                                                                        />
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </PopoverContent>
                                                </Popover>

                                                {/* Face Popup */}
                                                <Popover>
                                                    <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                                                        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/10 to-purple-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                                        <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                            <User className="w-4 h-4" />
                                                            <span className='hidden sm:block'>Face</span>
                                                        </div>
                                                    </PopoverTrigger>
                                                    <PopoverContent className='w-[400px] p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                                                        <FormField
                                                            control={form.control}
                                                            name="includePerson"
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                                                        <User className="w-4 h-4" />
                                                                        Include Person
                                                                    </FormLabel>
                                                                    <div className="grid grid-cols-3 gap-3 mt-4">
                                                                        {[
                                                                            ["auto", "Auto"],
                                                                            ["yes", "Yes"],
                                                                            ["no", "No"],
                                                                        ].map(([value, label]) => (
                                                                            <PersonOption
                                                                                key={value}
                                                                                value={value}
                                                                                label={label}
                                                                                isSelected={field.value === value}
                                                                                onClick={() => field.onChange(value)}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />

                                                        {/* Face Upload */}
                                                        <FormField
                                                            control={form.control}
                                                            name="faceImage"
                                                            render={({ field }) => (
                                                                <FormItem className="mt-6">
                                                                    <FormLabel className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                                        Custom Face Image
                                                                    </FormLabel>
                                                                    <FormControl>
                                                                        <div
                                                                            className={`relative mt-3 border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center h-40 transition-all duration-300 ${
                                                                                field.value 
                                                                                    ? 'border-blue-400 bg-blue-50 dark:bg-blue-500/10' 
                                                                                    : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50 hover:border-gray-400 dark:hover:border-gray-500'
                                                                            }`}
                                                                            onDragOver={(e) => {
                                                                                e.preventDefault();
                                                                                e.currentTarget.classList.add('border-blue-400', 'bg-blue-50', 'dark:bg-blue-500/10');
                                                                            }}
                                                                            onDragLeave={(e) => {
                                                                                e.preventDefault();
                                                                                if (!field.value) {
                                                                                    e.currentTarget.classList.remove('border-blue-400', 'bg-blue-50', 'dark:bg-blue-500/10');
                                                                                }
                                                                            }}
                                                                            onDrop={(e) => {
                                                                                e.preventDefault();
                                                                                const file = e.dataTransfer.files[0];
                                                                                if (file && file.type.startsWith('image/')) {
                                                                                    const reader = new FileReader();
                                                                                    reader.onload = (event) => {
                                                                                        const imageValue = event.target?.result as string | null;
                                                                                        field.onChange(imageValue);
                                                                                        recalculateCost({
                                                                                            modelVersion: form.watch("modelVersion"),
                                                                                            faceImage: imageValue,
                                                                                        });
                                                                                    };
                                                                                    reader.readAsDataURL(file);
                                                                                }
                                                                            }}
                                                                        >
                                                                            {field.value ? (
                                                                                <div className="relative w-full h-full flex items-center justify-center">
                                                                                    <Image
                                                                                        src={field.value}
                                                                                        alt="Face preview"
                                                                                        layout="fill"
                                                                                        objectFit="contain"
                                                                                        className="rounded-xl"
                                                                                    />
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => field.onChange(null)}
                                                                                        className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 transition-colors shadow-lg"
                                                                                    >
                                                                                        <X size={16} />
                                                                                    </button>
                                                                                </div>
                                                                            ) : (
                                                                                <div className="flex flex-col items-center">
                                                                                    <div className="p-3 bg-gray-200 dark:bg-gray-700 rounded-xl mb-3">
                                                                                        <UploadIcon className="w-6 h-6 text-gray-500" />
                                                                                    </div>
                                                                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Drop your image here</p>
                                                                                    <p className="text-xs text-gray-500 mb-3">or</p>
                                                                                    <label htmlFor="face-upload" className="cursor-pointer">
                                                                                        <span className="px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-xl transition-colors font-medium">
                                                                                            Choose File
                                                                                        </span>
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
                                                    </PopoverContent>
                                                </Popover>

                                                {/* Style Popup */}
                                                <Popover>
                                                    <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                                                        <div className="absolute inset-0 bg-gradient-to-r from-pink-500/0 via-pink-500/10 to-pink-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                                        <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                            <Palette className="w-4 h-4" />
                                                            <span className='hidden sm:block'>Style</span>
                                                        </div>
                                                    </PopoverTrigger>
                                                    <PopoverContent className='w-[600px] p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl max-h-[80vh] overflow-y-auto'>
                                                        <FormField
                                                            control={form.control}
                                                            name="style"
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                                                                        <Palette className="w-4 h-4" />
                                                                        Choose Style
                                                                    </FormLabel>
                                                                    <div className="grid grid-cols-3 gap-4">
                                                                        {[
                                                                            ["auto", "Auto", "/style/auto.jpg"],
                                                                            ["textFocused", "Text Focused", "/style/textFocused.jpg"],
                                                                            ["reactionFace", "Reaction Face", "/style/reactionFace.jpg"],
                                                                            ["redArrows", "Red Arrows", "/style/redArrows.jpg"],
                                                                            ["beforeAfter", "Before & After", "/style/beforeAfter.jpg"],
                                                                            ["neonGlow", "Neon Glow", "/style/neonGlow.jpg"],
                                                                            ["darkContrast", "Dark Contrast", "/style/darkContrast.webp"],
                                                                            ["numberedList", "Numbered List", "/style/numberedList.jpg"],
                                                                            ["3DPop-Out", "3D Pop-Out", "/style/3DPop-Out.jpg"],
                                                                            ["minimalistClean", "Minimalist Clean", "/style/minimalistClean.jpg"],
                                                                            ["animatedConcept", "Animated Concept", "/style/animatedConcept.jpg"],
                                                                            ["mrbeast", "MrBeast", "/style/mrbeast.jpg"],
                                                                        ].map(([style, label, img]) => (
                                                                            <StyleOption
                                                                                key={style}
                                                                                style={style}
                                                                                label={label}
                                                                                img={img}
                                                                                isSelected={field.value === style}
                                                                                onClick={() => field.onChange(style)}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </PopoverContent>
                                                </Popover>

                                                {/* Aspect Ratio Popup */}
                                                <Popover>
                                                    <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                                                        <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/10 to-green-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                                        <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                            <Crop className="w-4 h-4" />
                                                            <span className='hidden sm:block'>{form.watch("aspectRatio") || "16:9"}</span>
                                                        </div>
                                                    </PopoverTrigger>
                                                    <PopoverContent className='w-[300px] p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                                                        <FormField
                                                            control={form.control}
                                                            name="aspectRatio"
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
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
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </PopoverContent>
                                                </Popover>

                                                {/* Model Version (if beta features enabled) */}
                                                {showBetaFeatures && (
                                                    <Popover>
                                                        <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                                                            <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                                <span>{form.watch("modelVersion") || "V1"}</span>
                                                            </div>
                                                        </PopoverTrigger>
                                                        <PopoverContent className='w-[250px] p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                                                            <FormField
                                                                control={form.control}
                                                                name="modelVersion"
                                                                render={({ field }) => (
                                                                    <FormItem>
                                                                        <FormLabel className="text-base font-semibold text-gray-900 dark:text-white mb-4">
                                                                            Model Version
                                                                        </FormLabel>
                                                                        <div className="flex justify-center gap-6">
                                                                            {[
                                                                                ["V1", "V1"],
                                                                                ["V2", "V2"],
                                                                            ].map(([value, label]) => (
                                                                                <div key={value} onClick={() => {
                                                                                    field.onChange(value)
                                                                                    setMODEL_VERSION(value);
                                                                                    recalculateCost({
                                                                                        modelVersion: value,
                                                                                        faceImage: form.watch("faceImage"),
                                                                                    });
                                                                                }}>
                                                                                    <ModelVersionOption
                                                                                        value={value}
                                                                                        label={label}
                                                                                        isSelected={field.value === value}
                                                                                    />
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                        <FormMessage />
                                                                    </FormItem>
                                                                )}
                                                            />
                                                        </PopoverContent>
                                                    </Popover>
                                                )}

                                                {/* Custom Instructions */}
                                                <Popover>
                                                    <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 p-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                                                        <Settings className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                                                    </PopoverTrigger>
                                                    <PopoverContent className='w-[400px] p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                                                        <FormField
                                                            control={form.control}
                                                            name="customInstructions"
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                                                        <Settings className="w-4 h-4" />
                                                                        Custom Instructions
                                                                    </FormLabel>
                                                                    <FormControl>
                                                                        <Textarea
                                                                            className="mt-3 min-h-[100px] resize-none rounded-xl border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:border-blue-400 focus:ring-blue-400"
                                                                            placeholder="Add specific details like 'make background green' or 'add glowing effects'..."
                                                                            {...field}
                                                                        />
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </PopoverContent>
                                                </Popover>
                                            </div>

                                            {/* Generate Button */}
                                            <button
                                                disabled={!session?.user.credits || session?.user.credits! < IMAGE_GENERATION_COST || isLoading}
                                                className={`group relative overflow-hidden font-semibold text-lg px-8 py-4 rounded-2xl transition-all duration-300 ${
                                                    !session?.user.credits || session?.user.credits! < IMAGE_GENERATION_COST || isLoading 
                                                        ? 'opacity-50 cursor-not-allowed bg-gray-400' 
                                                        : 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-500 hover:via-purple-500 hover:to-pink-500 text-white shadow-lg hover:shadow-xl hover:scale-105'
                                                }`}
                                                type="submit"
                                            >
                                                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                                <span className='flex justify-center items-center gap-3'>
                                                    <Wand2 className="w-5 h-5" />
                                                    Generate
                                                    <span className='flex gap-1 items-center bg-white/20 rounded-lg px-2 py-1'>
                                                        <Sparkles className="w-4 h-4" />
                                                        {IMAGE_GENERATION_COST}
                                                    </span>
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </Form>
                    </div>

                    {/* Loading Animation */}
                    {isLoading && (
                        <div className='my-16 flex items-center justify-center'>
                            <div className='w-full max-w-2xl'>
                                <GeneratingImageAnimation loading={isLoading} aspectRatio={formData?.aspectRatio} progress={progress} />
                            </div>
                        </div>
                    )}

                    {/* Generated Image */}
                    {(!isLoading && generatedCompressedImage.length > 1) && (
                        <div className='my-16 flex items-center justify-center'>
                            <div className='w-full max-w-2xl'>
                                <div className={`relative group ${
                                    generatedImageData?.aspectRatio == '1:1' 
                                        ? 'aspect-square' 
                                        : generatedImageData?.aspectRatio == '9:16' 
                                            ? 'aspect-[9/16]' 
                                            : 'aspect-[16/9]'
                                } rounded-3xl overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-300`}>
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-300 -z-10"></div>
                                    
                                    <ImagePopupGeneratedImage
                                        thumbnailSrc={generatedCompressedImage}
                                        fullImageSrc={generatedCompressedImage}
                                        videoTitle={generatedImageData?.videoTitle!}
                                        createdDate={formatTimestamp(Date.now())}
                                        downloadLink={generatedOriginalImage}
                                        includeText={generatedImageData?.includeText!}
                                        textOnThumbnail={generatedImageData?.textOnThumbnail!}
                                        includePerson={generatedImageData?.includePerson!}
                                        style={generatedImageData?.style!}
                                        aspectRatio={generatedImageData?.aspectRatio!}
                                        customInstructions={generatedImageData?.customInstructions!}
                                    />
                                    
                                    <div className='absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 via-transparent to-transparent p-6'>
                                        <div className='flex justify-between items-center'>
                                            <div></div>
                                            <button 
                                                className='flex items-center gap-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all duration-300 px-4 py-2 rounded-xl text-white font-medium hover:scale-105' 
                                                onClick={() => handleDownload(generatedOriginalImage)}
                                            >
                                                <ArrowDownToLine className="w-4 h-4" />
                                                Download
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Explore Section */}
                    <div className='mt-24'>
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                                Explore Gallery
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400">
                                Get inspired by thumbnails created by our community
                            </p>
                        </div>
                        <ExploreImages />
                    </div>
                </div>
            </div>
        </Sidebar>
    )
}

export default page