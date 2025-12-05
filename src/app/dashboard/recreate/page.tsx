"use client"
import Sidebar from '@/components/Sidebar'
import React, { useEffect, useState, Suspense } from 'react'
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
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import Image from 'next/image'
import { ArrowDownToLine, Sparkles, UploadIcon, X, Wand2, PlusIcon, Repeat2, Zap, ArrowRight } from 'lucide-react'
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
import Link from 'next/link'
import handleDownload from '@/lib/handleDownload'
import EnhanceImagePopup from '@/components/EnhanceImagePopup'
import { Input } from '@/components/ui/input'
import { redirect, useRouter, useSearchParams } from 'next/navigation'
import MasonryGrid from '@/components/MasonryGrid'
import { useToast } from '@/context/ToastContext'

const formSchema = z.object({
    style: z.string().min(1, "Style not correct"),
    images: z
        .array(z.string())
        .min(1, "At least one image is required")
        .max(7, "You can upload up to 7 images"),
    isPrivate: z.boolean(),
})

type UploadError = {
    title?: string;
    message: string;
};

const allowedStyles = [
    { value: "3DFigurine", label: "3D Figurine", img: "/recreateImgs/3DFigurine.webp" },
    { value: "viralHug", label: "Viral Hug", img: "/recreateImgs/viralHug.webp" },
    { value: "partyHug", label: "Party Hug", img: "/recreateImgs/partyHug.webp" },
    { value: "cyberBlur", label: "Cyber Blur", img: "/recreateImgs/cyberBlur.webp" },
    { value: "dreamscape", label: "Dreamscape", img: "/recreateImgs/dreamscape.webp" },
    { value: "goldenShadow", label: "Golden Shadow", img: "/recreateImgs/goldenShadow.webp" },
    { value: "urbanNeon", label: "Urban Neon", img: "/recreateImgs/urbanNeon.webp" },
    { value: "monochromeEditorial", label: "Monochrome Editorial", img: "/recreateImgs/monochromeEditorial.webp" },
    { value: "playfulEditorial", label: "Playful Editorial", img: "/recreateImgs/playfulEditorial.webp" },
    { value: "minimalVogue", label: "Minimal Vogue", img: "/recreateImgs/minimalVogue.webp" },
    { value: "highFashionClassic", label: "High-Fashion Classic", img: "/recreateImgs/highFashionClassic.webp" },
    { value: "goldenSerenity", label: "Golden Serenity", img: "/recreateImgs/goldenSerenity.webp" },
    { value: " reflectiveEditorial", label: "Reflective Editorial", img: "/recreateImgs/reflectiveEditorial.webp" },
    { value: "retroRedBoy", label: "Retro Red Boy", img: "/recreateImgs/retroRedBoy.webp" },
    { value: "celebrityNightSelfie", label: "Celebrity Night Selfie", img: "/recreateImgs/celebrityNightSelfie.webp" },
    { value: "floatingBooks", label: "Floating Books", img: "/recreateImgs/floatingBooks.webp" },
    { value: "moodyMirror", label: "Moody Mirror", img: "/recreateImgs/moodyMirror.webp" },
    { value: "vintageBloomSaree", label: "Vintage Bloom Saree", img: "/recreateImgs/vintageBloomSaree.webp" },
    { value: "vintageShadowCouple", label: "Vintage Shadow Couple", img: "/recreateImgs/vintageShadowCouple.webp" },
    { value: "retroRedSaree", label: "Retro Red Saree", img: "/recreateImgs/retroRedSaree.webp" },
    { value: "garbaLook", label: "Garba Look", img: "/recreateImgs/garbaLook.webp" },
    { value: "retroSareeCouple", label: "Retro Saree Couple", img: "/recreateImgs/retroSareeCouple.webp" },





] as const

const StyleSchema = z.enum(allowedStyles.map(m => m.value) as [string, ...string[]])

// Create a separate component for the main page content that uses useSearchParams
const RecreatePageContent = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<z.infer<typeof formSchema>>()
    const [generatedImageData, setGeneratedImageData] = useState<z.infer<typeof formSchema>>()
    const [progress, setProgress] = useState(0);
    const [isDragOver, setIsDragOver] = useState(false)
    const [IMAGE_GENERATION_COST, setIMAGE_GENERATION_COST] = useState("1")
    const [images, setImages] = useState<string[]>([]);
    const [selectedStyle, setSelectedStyle] = useState<(typeof allowedStyles)[number] | null>(null)
    const [showCreditMessage, setShowCreditMessage] = useState(false)

    const router = useRouter()
    const [uploadErrors, setUploadErrors] = useState<UploadError[]>([]);
    const searchParams = useSearchParams()
    const toast = useToast();

    const { data: session, status, update } = useSession()
    const currentPlan = session?.user.subscriptionType
    const userAuthenticated = status
    const imageEditUsed = session?.user?.imageEditUsed || 0
    const userCredits = session?.user?.credits || 0

    const scrollToTemplates = () => {
        const templatesSection = document.getElementById('templates-section');
        if (templatesSection) {
            templatesSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    };

    const handleClick = (value: any) => {
        router.push(`/dashboard/recreate?style=${value}`)
        const templatesSection = document.getElementById('recreate-section');
        if (templatesSection) {
            templatesSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    };

    useEffect(() => {
        const style = searchParams.get("style")
        if (style) {
            const result = StyleSchema.safeParse(style)

            if (!result.success) {
                console.error("Invalid style:", style)
                setSelectedStyle(null) // fallback
            } else {
                const match = allowedStyles.find((m) => m.value === result.data)!
                setSelectedStyle(match)
            }
        }
    }, [searchParams])

    // Handle redirect on client side instead of during SSR
    useEffect(() => {
        if (!searchParams.get("style")) {
            router.replace("/dashboard/recreate?style=viralHug");
        }
    }, [searchParams, router]);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            style: "viralHug",
            images: [],
            isPrivate: false,
        },
    });

    useEffect(() => {
        if (images.length > 0) {
            form.setValue("images", images, { shouldValidate: true });
        } else {
            form.setValue("images", images, { shouldValidate: false });
        }
    }, [images, form]);

    // Handle new image upload with better error handling
    const handleImageUpload = (file: File) => {

        if (!file || !file.type.startsWith("image/")) {
            setUploadErrors([{
                title: "Invalid Image Format",
                message: `${file?.name || 'File'} is not a valid image format`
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

        if (images.length >= 7) {
            setUploadErrors([{
                message: "Maximum 7 images allowed"
            }]);
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const result = event.target?.result as string;
            setImages((prev) => [...prev, result]);
        };
        reader.onerror = () => {
            setUploadErrors([{
                message: `Failed to read ${file.name}`
            }]);
        };
        reader.readAsDataURL(file);
    };

    const removeImage = (index: number) => {
        setImages((prev) => prev.filter((_, i) => i !== index));
        setUploadErrors([]);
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

        const files = Array.from(e.dataTransfer.files);
        files.forEach(file => {
            if (file.type.startsWith('image/') && images.length < 7) {
                handleImageUpload(file);
            }
        });
    };

    async function onSubmit(data: z.infer<typeof formSchema>) {

        if (!(status === "authenticated")) {
            return;
        }

        if (!session?.user.credits || session?.user.credits <= (parseInt(IMAGE_GENERATION_COST) || 1)) {
            setShowCreditMessage(true)
            return
        }

        setProgress(0)
        setIsLoading(true)
        setFormData(data)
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
        }, 250);

        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/recreateImage`, {
                data,
                selectedStyle: selectedStyle?.value
            })
            const uploadedImgUrl = res.data.res
            const { originalImageUrl, compressedImageUrl } = uploadedImgUrl

            const category = null
            const imageData = selectedStyle?.value
            const type = "recreate"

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

            // Update session to get latest usage/credit data
            await update()

            setGeneratedImageData(data)
            setGeneratedOriginalImage(originalImageUrl)
            setGeneratedCompressedImage(compressedImageUrl)

            // The cost will be automatically updated by the useEffect when session updates

        } catch (error: any) {
            console.error(error)
            const status = error.response?.status;
            const data = error.response?.data;
            console.error('Mobile Error:', error.response?.data || error.message);
            const message =
                axios.isAxiosError(error)
                    ? error.response?.data?.message || error.message
                    : 'Internal server error. Please try again.';
            toast.showError(message);


            if (status === 403) {
                // Daily limit
                setUploadErrors([{ title: "Daily Limit Reached", message: data.error }]);
            } else {
                // Generic fallback
                setUploadErrors([{ title: "Server Error", message: "Failed to process images. Please try again." }]);
            }

        } finally {
            clearInterval(interval);
            await new Promise((resolve) => setTimeout(resolve, 400));
            setProgress(100);
            setIsLoading(false);
        }
    }

    // Individual grid item component
    const StyleCard = ({ item, onClick }: any) => {
        return (
            <div
                className="cursor-pointer relative group break-inside-avoid mb-4 transform transition-all duration-500 hover:scale-[1.02] hover:z-10"
                onClick={() => onClick(item.value)}
            >
                {/* Main image container with enhanced styling */}
                <div className="relative overflow-hidden rounded-xl shadow-lg group-hover:shadow-2xl transition-all duration-500">
                    <img
                        src={item.img}
                        alt={item.value}
                        className="w-full h-auto object-cover transition-all duration-500 group-hover:scale-105"
                        loading="lazy"
                    />

                    {/* Gradient overlay for better text readability */}
                    <div className="absolute inset-0 bg-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300" />

                    {/* Shimmer effect on hover */}
                    {/* <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12" /> */}
                </div>

                {/* Center label with enhanced styling */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="text-center transform -translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        <span className="text-white text-xl font-bold drop-shadow-2xl tracking-wide">
                            {item.label}
                        </span>
                        <div className="mt-2 flex items-center justify-center space-x-1 text-white/80">
                            <Repeat2 size={16} />
                            <span className="text-sm font-medium">Recreate</span>
                        </div>
                    </div>
                </div>

            </div>
        );
    };

    return (
        <div className='relative bg-white dark:bg-black min-h-screen'>
            <Sidebar>
                <div className='relative min-h-screen' id="recreate-section">
                    {/* Header */}
                    <div className='flex mx-3 sm:mx-6 py-3 justify-between items-center relative z-10'>
                        <Breadcrumb className='hidden md:block'>
                            <BreadcrumbList>
                                <BreadcrumbItem>
                                    <BreadcrumbLink href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                                        Dashboard
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator className="text-gray-400 dark:text-gray-600" />
                                <BreadcrumbItem>
                                    <BreadcrumbPage className="text-gray-900 dark:text-white font-semibold">Recreate</BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                        <Link
                            href="/"
                            className="flex items-center md:hidden ml-2 gap-1 group transition-transform duration-200 hover:scale-105"
                            aria-label="NeamX - Go to homepage"
                        >
                            <h1 className="text-lg sm:text-xl font-extrabold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
                                Neam
                            </h1>
                            <div className="relative">
                                <Image
                                    className="w-5 h-5 sm:w-6 sm:h-6 lg:w-10 lg:h-10 transition-transform duration-200 group-hover:rotate-12"
                                    width={40}
                                    height={40}
                                    src="/logo1.png"
                                    alt="Neam logo"
                                    priority
                                />
                                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                            </div>
                        </Link>

                        <Link href='/pricing'>
                            <button className='group relative overflow-hidden bg-gradient-to-br from-blue-700 to-blue-600 transition-all duration-300 text-white py-2 px-3 sm:py-3 sm:px-5 text-xs sm:text-sm rounded-xl sm:rounded-2xl flex items-center gap-2 sm:gap-3 shadow-lg hover:shadow-xl hover:scale-105'>
                                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                <div className='flex items-center gap-1 sm:gap-2'>
                                    <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
                                    <span className='font-semibold'>{session?.user.credits || 0}</span>
                                </div>
                                <div className='w-px h-3 sm:h-4 bg-white/30'></div>
                                <span className='font-medium hidden sm:inline'>Buy Credits</span>
                                <span className='font-medium sm:hidden'>Buy</span>
                            </button>
                        </Link>
                    </div>

                    <div className='relative z-10 mx-3 sm:mx-6'>

                        {/* Main Title */}
                        <div className="text-center my-8 sm:my-12">
                            <h1 className='  text-2xl sm:text-3xl mt-3 sm:mt-5 font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent mb-3 sm:mb-4'>
                                Recreate
                                {/* <span className="relative text-lg m-4 font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 dark:from-blue-300 dark:via-purple-300 dark:to-indigo-300 bg-clip-text text-transparent tracking-wide">
                  Beta
                </span> */}
                            </h1>
                            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto px-4">
                                Recreate viral images—no prompt needed.
                            </p>
                        </div>

                        {/* Main form container */}
                        <div className='relative z-40 max-w-6xl mx-auto mb-8 sm:mb-12 px-4 sm:px-6 lg:px-8'>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
                                    <div className='relative group'>
                                        {/* Glassmorphism container with improved mobile responsiveness */}
                                        <div className='relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-2xl border border-white/20 dark:border-gray-700/30 rounded-2xl sm:rounded-3xl lg:rounded-[2rem] p-4 sm:p-6 lg:p-8 shadow-2xl shadow-black/10 dark:shadow-black/30'>

                                            {/* Subtle background pattern */}
                                            <div className="absolute inset-0 rounded-2xl sm:rounded-3xl lg:rounded-[2rem] bg-gradient-to-br from-blue-50/30 via-transparent to-purple-50/30 dark:from-blue-900/10 dark:via-transparent dark:to-purple-900/10 pointer-events-none"></div>

                                            {/* Content grid - Responsive layout */}
                                            <div className='relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12'>

                                                {/* Left Column - Main Image Upload */}
                                                <div className='order-1 lg:order-1'>
                                                    <FormField
                                                        control={form.control}
                                                        name="images"
                                                        render={({ field }) => (
                                                            <FormItem className="space-y-4">
                                                                <FormLabel className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200 block text-center lg:text-left">
                                                                    Upload Your Image
                                                                </FormLabel>
                                                                <FormControl>
                                                                    <div
                                                                        className={`relative border-2 border-dashed rounded-xl sm:rounded-2xl lg:rounded-3xl p-6 sm:p-8 lg:p-10 transition-all duration-500 ${images.length > 0
                                                                            ? 'border-blue-400/60 bg-blue-500/5 shadow-lg shadow-blue-500/10 ring-1 ring-blue-400/20'
                                                                            : isDragOver
                                                                                ? 'border-blue-400/60 bg-blue-500/5 shadow-lg shadow-blue-500/10 scale-[1.01] ring-1 ring-blue-400/20'
                                                                                : 'border-gray-300/60 dark:border-gray-600/60 bg-gray-100/30 dark:bg-gray-800/30 hover:border-gray-400/80 dark:hover:border-gray-500/80 hover:bg-gray-100/50 dark:hover:bg-gray-800/50'
                                                                            }`}
                                                                        onDragOver={handleDragOver}
                                                                        onDragLeave={handleDragLeave}
                                                                        onDrop={handleDrop}
                                                                    >
                                                                        {images.length === 0 ? (
                                                                            <div className="flex flex-col items-center justify-center min-h-[200px] sm:min-h-[280px] lg:min-h-[320px] text-center">
                                                                                {/* Upload icon with animation */}
                                                                                <div className={`mb-6 sm:mb-8 p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-3xl transition-all duration-500 ${isDragOver
                                                                                    ? 'bg-blue-500/20 scale-110'
                                                                                    : 'bg-gray-200/50 dark:bg-gray-700/50 group-hover:bg-gray-200/70 dark:group-hover:bg-gray-700/70'
                                                                                    }`}>
                                                                                    <UploadIcon className={`w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 transition-all duration-500 ${isDragOver
                                                                                        ? 'text-blue-400 animate-bounce'
                                                                                        : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'
                                                                                        }`} />
                                                                                </div>

                                                                                {/* Text content */}
                                                                                <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
                                                                                    <p className="text-base sm:text-lg lg:text-xl text-gray-700 dark:text-gray-300 font-medium">
                                                                                        Drag & drop your image here
                                                                                    </p>
                                                                                    <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">
                                                                                        or click to browse from your device
                                                                                    </p>
                                                                                    <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-500">
                                                                                        Supports JPG, PNG, WebP • Max 10MB
                                                                                    </p>
                                                                                </div>

                                                                                {/* Upload button */}
                                                                                <label htmlFor="main-image-upload" className="cursor-pointer group/btn">
                                                                                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 sm:px-8 lg:px-10 py-3 sm:py-4 lg:py-5 rounded-xl sm:rounded-2xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-xl shadow-lg text-sm sm:text-base lg:text-lg">
                                                                                        Choose File
                                                                                    </div>
                                                                                    <input
                                                                                        id="main-image-upload"
                                                                                        type="file"
                                                                                        accept="image/*"
                                                                                        className="hidden"
                                                                                        onChange={(e) => {
                                                                                            const file = e.target.files?.[0];
                                                                                            if (file) handleImageUpload(file);
                                                                                        }}
                                                                                        aria-label="Upload main image"
                                                                                    />
                                                                                </label>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden group/image">
                                                                                <Image
                                                                                    src={images[0]}
                                                                                    alt="Main image preview"
                                                                                    fill
                                                                                    className="object-contain transition-all duration-500 group-hover/image:scale-105"
                                                                                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 40vw"
                                                                                />
                                                                                {/* Remove button */}
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={(e) => {
                                                                                        e.preventDefault();
                                                                                        e.stopPropagation();
                                                                                        removeImage(0);
                                                                                    }}
                                                                                    className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 sm:p-2.5 transition-all duration-300 hover:scale-110 shadow-xl opacity-0 group-hover/image:opacity-100 z-10"
                                                                                    aria-label="Remove main image"
                                                                                >
                                                                                    <X size={18} className="sm:w-5 sm:h-5" />
                                                                                </button>
                                                                                {/* Overlay gradient */}
                                                                                <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-black/10 rounded-xl sm:rounded-2xl opacity-0 group-hover/image:opacity-100 transition-all duration-300"></div>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </FormControl>
                                                                <FormMessage className="text-sm text-red-500 dark:text-red-400" />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>

                                                {/* Right Column - Style Preview */}
                                                <div className='order-2 lg:order-2'>
                                                    <div
                                                        className="relative group/style cursor-pointer transition-all duration-500 hover:scale-[1.01] active:scale-[0.99] p-2 sm:p-4 rounded-xl sm:rounded-2xl hover:bg-gray-50/50 dark:hover:bg-gray-800/30"
                                                        onClick={scrollToTemplates}
                                                    >
                                                        {/* Header */}
                                                        <div className="text-center mb-4 sm:mb-6">
                                                            <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                                                                Selected Style
                                                            </h3>
                                                        </div>

                                                        {selectedStyle ? (
                                                            <div className="flex flex-col items-center">
                                                                {/* Style preview with responsive aspect ratio */}
                                                                <div className="relative w-full max-w-[240px] sm:max-w-[280px] lg:max-w-[320px] aspect-[3/4] rounded-xl sm:rounded-2xl lg:rounded-3xl overflow-hidden mb-4 sm:mb-6 hover:shadow-2xl hover:shadow-blue-500/20 group-hover/style:ring-2 group-hover/style:ring-blue-500/40">

                                                                    {/* Animated gradient border */}
                                                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-500 to-indigo-500 p-[2px] rounded-xl sm:rounded-2xl lg:rounded-3xl group-hover/style:animate-none">
                                                                        <div className="w-full h-full bg-white dark:bg-gray-800 rounded-[calc(0.75rem-2px)] sm:rounded-[calc(1rem-2px)] lg:rounded-[calc(1.5rem-2px)] overflow-hidden">

                                                                            {/* Image container */}
                                                                            <div className="relative w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800">
                                                                                <img
                                                                                    src={selectedStyle.img}
                                                                                    alt={selectedStyle.label}
                                                                                    className="w-full h-full object-cover transition-all duration-700 group-hover/style:scale-110"
                                                                                    loading="lazy"
                                                                                />

                                                                                {/* Hover overlay */}
                                                                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 opacity-0 group-hover/style:opacity-100 transition-all duration-500"></div>

                                                                                {/* Enhanced glassmorphism label */}
                                                                                <div className="absolute inset-0 flex items-center justify-center p-4">
                                                                                    <div className="relative group/label">
                                                                                        {/* Main glassmorphism container */}
                                                                                        <div className="bg-white/10 dark:bg-white/5 backdrop-blur-xl px-2 sm:px-3 lg:px-5 py-1 sm:py-2 lg:py-2 rounded-xl sm:rounded-2xl lg:rounded-3xl border border-white/30 dark:border-white/20 shadow-2xl transform transition-all duration-700 group-hover/style:scale-110 group-hover/style:bg-white/20 dark:group-hover/style:bg-white/10 hover:border-white/50 dark:hover:border-white/30">

                                                                                            {/* Inner glow effect */}
                                                                                            <div className="absolute inset-0 rounded-xl sm:rounded-2xl lg:rounded-3xl bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover/style:opacity-100 transition-opacity duration-700"></div>

                                                                                            {/* Shimmer effect */}
                                                                                            <div className="absolute inset-0 rounded-xl sm:rounded-2xl lg:rounded-3xl overflow-hidden">
                                                                                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 translate-x-[-200%] group-hover/style:translate-x-[200%] transition-transform duration-1000 ease-out"></div>
                                                                                            </div>

                                                                                            {/* Text content */}
                                                                                            <span className="relative z-10 text-sm sm:text-base lg:text-lg font-bold text-white drop-shadow-lg transition-all duration-500 text-center block">
                                                                                                {selectedStyle.label}
                                                                                            </span>

                                                                                            {/* Bottom highlight */}
                                                                                            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-60"></div>
                                                                                        </div>

                                                                                        {/* Outer glow ring */}
                                                                                        <div className="absolute inset-0 rounded-xl sm:rounded-2xl lg:rounded-3xl bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-xl opacity-0 group-hover/style:opacity-100 transition-all duration-700 -z-10"></div>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="flex flex-col items-center">
                                                                {/* No style selected - responsive design */}
                                                                <div className="relative w-full max-w-[280px] sm:max-w-[320px] lg:max-w-[360px] aspect-[3/4] rounded-xl sm:rounded-2xl lg:rounded-3xl overflow-hidden mb-4 sm:mb-6 transition-all duration-500 hover:shadow-xl group-hover/style:ring-2 group-hover/style:ring-gray-400/30">
                                                                    <div className="absolute inset-0 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl sm:rounded-2xl lg:rounded-3xl group-hover/style:border-gray-400 dark:group-hover/style:border-gray-500 transition-colors duration-300">
                                                                        <div className="w-full h-full bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-lg sm:rounded-xl lg:rounded-2xl flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">

                                                                            {/* Icon with responsive sizing */}
                                                                            <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gray-200 dark:bg-gray-700 rounded-2xl lg:rounded-3xl flex items-center justify-center mb-4 sm:mb-6 group-hover/style:scale-110 transition-transform duration-300">
                                                                                <svg className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 002 2z" />
                                                                                </svg>
                                                                            </div>

                                                                            {/* Error message */}
                                                                            <div className="text-center space-y-2">
                                                                                <h4 className="text-sm sm:text-base lg:text-lg font-semibold text-gray-600 dark:text-gray-400">
                                                                                    No Style Selected
                                                                                </h4>
                                                                                <p className="text-xs sm:text-sm lg:text-base text-gray-500 dark:text-gray-500 leading-relaxed px-2">
                                                                                    Choose a style to get started
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {/* Browse hint */}
                                                                <div className="flex items-center gap-2 sm:gap-3 text-gray-500 dark:text-gray-400 group-hover/style:text-gray-600 dark:group-hover/style:text-gray-300 transition-colors duration-300">
                                                                    <span className="text-xs sm:text-sm lg:text-base font-medium text-center">
                                                                        Browse styles below
                                                                    </span>
                                                                    <svg className="w-4 h-4 sm:w-5 sm:h-5 transform group-hover/style:translate-y-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                                                                    </svg>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                            </div>

                                            {/* Additional Images Section - Full width on mobile, integrated on desktop */}
                                            {images.length > 1 && (
                                                <div className="mt-8 sm:mt-10 lg:mt-12">
                                                    <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-700 dark:text-gray-300 mb-4 sm:mb-6 text-center">
                                                        Additional Images ({images.length - 1}/6)
                                                    </h3>
                                                    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-6 max-w-4xl mx-auto">
                                                        {images.slice(1).map((img, idx) => (
                                                            <div key={idx + 1} className="relative group/thumb">
                                                                <div className="aspect-square rounded-lg sm:rounded-xl lg:rounded-2xl overflow-hidden border-2 border-gray-200 dark:border-gray-700 group-hover/thumb:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-lg">
                                                                    <Image
                                                                        src={img}
                                                                        alt={`Additional image ${idx + 1}`}
                                                                        width={120}
                                                                        height={120}
                                                                        className="object-cover w-full h-full transition-transform duration-300 group-hover/thumb:scale-110"
                                                                        sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, (max-width: 1024px) 20vw, 16vw"
                                                                    />
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeImage(idx + 1)}
                                                                    className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 sm:p-1.5 lg:p-2 shadow-lg opacity-0 group-hover/thumb:opacity-100 transition-all duration-300 hover:scale-110 z-10"
                                                                    aria-label={`Remove additional image ${idx + 1}`}
                                                                >
                                                                    <X size={14} className="sm:w-4 sm:h-4" />
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Add More Button */}
                                            {images.length > 0 && images.length < 7 && (
                                                <div className="flex justify-center mt-6 sm:mt-8">
                                                    <Popover>
                                                        <PopoverTrigger asChild>
                                                            <button
                                                                type="button"
                                                                className='group/add relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-4 sm:px-6 lg:px-8 py-3 sm:py-4 lg:py-5 rounded-xl sm:rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl'
                                                                aria-label="Add more images"
                                                            >
                                                                <div className='flex items-center gap-2 sm:gap-3 font-semibold text-gray-700 dark:text-gray-300 text-sm sm:text-base lg:text-lg'>
                                                                    <PlusIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                                                                    <span>Add More Images</span>
                                                                </div>
                                                            </button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className='w-[300px] sm:w-[350px] p-4 sm:p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-xl sm:rounded-2xl shadow-2xl'>
                                                            <FormLabel className="text-gray-700 dark:text-gray-300 font-medium block mb-3 text-base sm:text-lg">
                                                                Add More Images
                                                            </FormLabel>
                                                            <Input
                                                                type="file"
                                                                accept="image/*"
                                                                multiple
                                                                disabled={images.length >= 7}
                                                                onChange={(e) => {
                                                                    const files = Array.from(e.target.files || []);
                                                                    files.forEach(file => handleImageUpload(file));
                                                                }}
                                                                className="mb-3 text-sm sm:text-base"
                                                                aria-label="Upload additional images"
                                                            />
                                                            <p className="text-xs sm:text-sm text-gray-500">
                                                                {images.length}/7 images uploaded
                                                            </p>
                                                        </PopoverContent>
                                                    </Popover>
                                                </div>
                                            )}

                                            {/* Enhanced Generate Button */}
                                            <div className="mt-8 sm:mt-10 lg:mt-12">
                                                <button
                                                    className={`w-full group/submit relative overflow-hidden py-4 sm:py-5 lg:py-6 px-6 sm:px-8 lg:px-10 rounded-xl sm:rounded-2xl lg:rounded-3xl text-white font-bold text-base sm:text-lg lg:text-xl transition-all duration-300 ${session?.user.credits! < 0 || isLoading
                                                        ? 'opacity-50 cursor-not-allowed bg-gray-500 dark:bg-gray-700'
                                                        : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg sm:shadow-xl lg:shadow-2xl hover:scale-[1.02] active:scale-95 hover:shadow-blue-500/25'
                                                        }`}
                                                    type="submit"
                                                    disabled={session?.user.credits! < 0 || isLoading || images.length === 0}
                                                    aria-label="Process images with AI"
                                                >
                                                    <div className='flex justify-center items-center gap-3 sm:gap-4'>
                                                        <Repeat2 className={`w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 ${isLoading ? 'animate-spin' : ''}`} />
                                                        <span>{isLoading ? 'Recreating...' : 'Recreate'}</span>
                                                        <span className='flex gap-1 items-center opacity-90 bg-white/20 text-sm rounded-lg px-2 py-1'>
                                                            <Sparkles className="w-4 h-4" />
                                                            {IMAGE_GENERATION_COST}
                                                        </span>
                                                    </div>
                                                    {!isLoading && (
                                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover/submit:translate-x-full transition-transform duration-1000"></div>
                                                    )}
                                                </button>
                                            </div>

                                        </div>
                                    </div>
                                </form>
                            </Form>
                        </div>

                        {/* Loading Animation */}
                        {isLoading && (
                            <div className='mt-8 sm:mt-16 flex justify-center'>
                                <div className='w-full max-w-3xl px-4'>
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
                                                    Add Credits to Recreate Images
                                                </h4>
                                            </div>

                                            <p className='text-gray-700 dark:text-gray-300 text-sm mb-4 leading-relaxed'>
                                                Your next viral image is just one click away. Add credits and start creating now.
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

                        {/* Generated Image Result */}
                        {(!isLoading && generatedCompressedImage.length > 1) && (
                            <div className='mt-8 sm:mt-16 flex justify-center items-center w-full'>
                                <div className='w-full max-w-2xl mx-auto px-4'>
                                    <div className='relative w-full'>
                                        {/* Optional gradient background - uncomment if needed */}
                                        {/* <div className='absolute inset-0 bg-gradient-to-br from-green-500/20 via-emerald-500/20 to-teal-500/20 rounded-2xl sm:rounded-3xl blur-xl'></div> */}
                                        <div className='relative w-full bg-white/50 dark:bg-gray-900/50 backdrop-blur-3xl border border-gray-300/40 dark:border-gray-600/40 rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-2xl'>

                                            {/* Header */}
                                            <div className='flex items-center justify-center gap-2 sm:gap-3 mb-4 sm:mb-6'>
                                                <div className='p-1.5 sm:p-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg sm:rounded-xl'>
                                                    <Sparkles className='w-4 h-4 sm:w-5 sm:h-5 text-green-400' />
                                                </div>
                                                <h3 className='text-lg sm:text-xl font-semibold text-gray-900 dark:text-white'>Result</h3>
                                            </div>

                                            {/* Image Container */}
                                            <div className='relative rounded-xl sm:rounded-2xl overflow-hidden shadow-lg sm:shadow-2xl mb-4 sm:mb-6'>
                                                <EnhanceImagePopup
                                                    thumbnailSrc={generatedCompressedImage}
                                                    fullImageSrc={generatedCompressedImage}
                                                    createdDate={formatTimestamp(Date.now())}
                                                    downloadLink={generatedOriginalImage}
                                                />
                                            </div>

                                            {/* Download Button - Centered */}
                                            <div className='flex justify-center'>
                                                <button
                                                    className='flex items-center gap-2 sm:gap-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 transition-all duration-300 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl font-semibold hover:scale-105 shadow-lg sm:shadow-xl hover:shadow-green-500/30 text-sm sm:text-base'
                                                    onClick={() => handleDownload(generatedOriginalImage)}
                                                    aria-label="Download enhanced image in high definition"
                                                >
                                                    <ArrowDownToLine className="w-4 h-4 sm:w-5 sm:h-5" />
                                                    <span className="hidden sm:inline">Download</span>
                                                    <span className="sm:hidden">Download</span>
                                                </button>
                                            </div>

                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Explore Images Section */}
                        <div className='mt-12 sm:mt-24 mx-auto  '>
                            <div className='mt-64' id="templates-section">
                                <div className="text-center mb-12">
                                    <h2 className="md:text-3xl text-base font-bold text-gray-600  dark:text-gray-400 mb-4">
                                        Choose a Style
                                    </h2>
                                    {/* <p className="text-gray-600 md:text-lg text-sm dark:text-gray-400">
                        See What Others are Creating
                </p> */}
                                </div>
                            </div>
                            {/* <div className=' gap-4 items-start flex-1 flex-col  grid grid-cols-3' > */}
                            <MasonryGrid >
                                {allowedStyles?.map((item, index) => (
                                    <StyleCard
                                        key={index}
                                        item={item}
                                        onClick={handleClick}
                                    />
                                ))}
                            </MasonryGrid>

                            {/* </div> */}
                        </div>
                    </div>
                </div>
            </Sidebar>
        </div>
    );
};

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
            <RecreatePageContent />
        </Suspense>
    );
};

export default Page;