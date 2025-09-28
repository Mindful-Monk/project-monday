"use client"
import Sidebar from '@/components/Sidebar'
import React, { useEffect, useState } from 'react'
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
import { Input } from "@/components/ui/input"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import Image from 'next/image'
import { Crop, Sparkles, TextIcon, UploadIcon, X, Wand2, Palette, User, Settings, Info } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import axios from 'axios'
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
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
import { useToast } from '@/context/ToastContext'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import GeneratedImgBtns from '@/components/GeneratedImgBtns'


const page = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<z.infer<typeof formSchema>>()
    const [generatedImageData, setGeneratedImageData] = useState<z.infer<typeof formSchema>>()
    const [progress, setProgress] = useState(0);
    const [IMAGE_GENERATION_COST, setIMAGE_GENERATION_COST] = useState("2")
    const [MODEL_VERSION, setMODEL_VERSION] = useState("V2")
    const [showBetaFeatures, setShowBetaFeatures] = useState(true)
    const { data: session, status, update } = useSession()
    const imageEditUsed = session?.user?.imageEditUsed || 0
    const [imageEditLimit, setImageEditLimit] = useState(0); // Store limit from server
    const [uploadErrors, setUploadErrors] = useState<{ title?: string; message: string }[]>([]);
    const [showLimitMessage, setShowLimitMessage] = useState(false)
    const [isFree, setIsFree] = useState(false)

    const credits = session?.user.credits

    const toast = useToast();

    const formSchema = z.object({
        videoTitle: z.string().min(3, "Video title must be at least 3 characters.").max(170, "Video title must not be more than 170 characters."),
        includeText: z.string().optional(),
        textOnThumbnail: z.string().max(70, "Text must not be more than 70 characters.").optional(),
        includePerson: z.string().optional(),
        faceImage: z.string().nullable().optional(),
        style: z.string(),
        aspectRatio: z.string(),
        isPrivate: z.boolean(),
        customInstructions: z.string().max(1000, "Video title must not be more than 170 characters.").optional(),
        modelVersion: z.string(),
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
            isPrivate: false,
            modelVersion: ((credits || 0) <= 0 ? "V1" : "V2"),
        },
    })


  useEffect(() => {

    // Fetch server-side "isFree"
    const fetchisFree = async () => {
      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/api/fetchIsFree`
        );
        // console.log("API says isFree:", response.data.isFree);
        setIsFree(response.data.isFree);
      } catch (error) {
        console.error("Failed to fetch imageEditUsed: ", error);
      }
    };

    fetchisFree();
  }, [imageEditUsed, credits])

    // Update cost calculation with proper dependencies and logic
    useEffect(() => {
        const currentModelVersion = form.watch("modelVersion");

        // Check if user is within free daily limit for V1 (limit is 2)
        if (isFree && currentModelVersion === 'V1') {
            setIMAGE_GENERATION_COST("Free")
        }
        else if (!isFree && currentModelVersion === 'V1') {
            setIMAGE_GENERATION_COST("2")
        }

        // V2 model costs credits
        else {
            // V2 pricing: 4 if custom face is used, otherwise 3
            const faceImgVal = form.watch("faceImage")
            const hasFace = !!faceImgVal && faceImgVal.length > 0
            setIMAGE_GENERATION_COST(hasFace ? "4" : "3")
        }
        // console.log("This is cost, ", IMAGE_GENERATION_COST)
        // ✅ dynamically update isPrivate based on cost
        form.setValue("isPrivate", IMAGE_GENERATION_COST !== "Free");

    }, [isFree, imageEditUsed, imageEditLimit, credits, form.watch("modelVersion"), form.watch("faceImage")])

    // Only set initial model version based on credits, don't change it automatically
    useEffect(() => {
        // Only set initial value if form hasn't been touched yet
        if (!form.formState.isDirty) {
            const initialModelVersion = (credits || 0) <= 0 ? 'V1' : 'V2';
            setMODEL_VERSION(initialModelVersion);
            form.setValue("modelVersion", initialModelVersion);
        }
    }, [credits, form])


    const validateImageFile = (file: File): { isValid: boolean; error?: string } => {
        // Check file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            return {
                isValid: false,
                error: 'Please upload only JPEG, PNG, or WebP images.'
            };
        }

        // Check file size (10MB = 10 * 1024 * 1024 bytes)
        const maxSize = 10 * 1024 * 1024; // 10MB in bytes
        if (file.size > maxSize) {
            return {
                isValid: false,
                error: 'Image size must be less than 10MB.'
            };
        }

        return { isValid: true };
    };



    async function onSubmit(data: z.infer<typeof formSchema>) {

        if (!(status === "authenticated")) {
            return;
        }
        setProgress(0)
        setIsLoading(true)
        setFormData(data)
        setUploadErrors([]);

        let afterInterval;
        if (data.modelVersion === "V1") {
            if (data.faceImage === null || data.faceImage === undefined) {
                afterInterval = 600;
            } else {
                afterInterval = 1400;
            }
        }
        else {
            if (data.faceImage === null || data.faceImage === undefined) {
                afterInterval = 700;
            } else {
                afterInterval = 3000;
            }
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
            let res;
            if (data.modelVersion === "V2") {
                res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/generateImageV2`, { data });
            } else if (data.modelVersion === "V1") {
                res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/generateImage`, { data });
            }

            const uploadedImgUrl = res?.data.res
            const category = res?.data.category
            const imageData = data
            const type = "thumbnail-generate"
            // console.log("This is category in client to sent to saveDb", category)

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

            const { originalImageUrl, compressedImageUrl } = uploadedImgUrl

            setGeneratedImageData(data)
            setGeneratedOriginalImage(originalImageUrl)
            setGeneratedCompressedImage(compressedImageUrl)

        } catch (error: any) {
            console.error('Mobile Error:', error.response?.data || error.message);
            const status = error.response?.status;
            const data = error.response?.data;

            if (status === 403) {
                // Daily limit reached
                setShowLimitMessage(true)
                setUploadErrors([{ title: "Daily Limit Reached", message: data.error }]);
            } else {
                // Generic fallback
                const message =
                    axios.isAxiosError(error)
                        ? error.response?.data?.message || error.message
                        : 'Internal server error. Please try again.';
                toast.showError(message);
            }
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
                className={`flex items-center justify-center md:p-3 md:text-base text-sm py-2 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 ${isSelected
                    ? 'bg-blue-600 text-white shadow-lg'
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
                    className={`w-32 h-fit rounded-xl overflow-hidden mb-3 transition-all duration-300 ${isSelected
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
                className={`flex items-center justify-center md:p-3 p-2 md:text-base text-sm  rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 ${isSelected
                    ? 'bg-blue-600 text-white shadow-lg'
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
            className={`flex flex-col items-center gap-3 cursor-pointer transition-all duration-300 hover:scale-110 ${isSelected ? "opacity-100" : "opacity-60 hover:opacity-90"
                }`}
            onClick={onClick}
        >
            <div
                className={`border-2 transition-all duration-300 rounded-lg p-2 ${isSelected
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
            <span className={`text-sm font-medium transition-colors ${isSelected ? 'text-blue-400' : 'dark:text-gray-300 text-gray-600'
                }`}>
                {label}
            </span>
        </div>
    );



    const ModelVersionOption = ({ value, label, isSelected, onClick }: any) => {
        const getModelInfo = (version: string) => {
            if (version === "V2") {
                return {
                    name: "V2",
                    description: "Advanced model for higher quality and more creative results",
                    badge: "Best"
                };
            }
            return {
                name: "V1",
                description: "Fast, reliable, and cost-effective. Great for most thumbnails",
                badge: null
            };
        };

        const modelInfo = getModelInfo(label);

        return (
            <div
                className={`relative flex items-center justify-between w-full cursor-pointer transition-all duration-200 py-3 px-4 rounded-lg group ${isSelected
                    ? "bg-blue-50 dark:bg-blue-900/20"
                    : "hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    }`}
                onClick={onClick}
            >
                <div className="flex flex-col flex-1">
                    <div className="flex items-center gap-2">
                        <span className={`font-semibold text-base ${isSelected ? "text-blue-600 dark:text-blue-400" : "text-gray-900 dark:text-gray-100"}`}>
                            {modelInfo.name}
                        </span>
                        {modelInfo.badge && (
                            <span className="text-xs bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent font-medium">
                                {modelInfo.badge}
                            </span>
                        )}
                    </div>
                    <p className={`text-sm mt-1 ${isSelected ? "text-blue-600/80 dark:text-blue-400/80" : "text-gray-600 dark:text-gray-400"}`}>
                        {modelInfo.description}
                    </p>
                </div>
                {isSelected && (
                    <div className="flex items-center">
                        <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const InfoTooltip = ({ content }: any) => (
        <TooltipProvider>
            <Tooltip delayDuration={300}>
                <TooltipTrigger asChild>
                    <Info className="h-4 w-4 ml-2 inline-block cursor-help text-zinc-400 hover:text-zinc-300" />
                </TooltipTrigger>
                <TooltipContent className="bg-zinc-800 text-white border-zinc-700 p-3 max-w-xs">
                    <div className="text-sm">{content}</div>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );

    return (
        <div className='relative text-sm min-h-screen w-screen'>
            <Sidebar>
                <div className='relative min-h-screen'>
                    {/* Header */}
                    <div className='flex md:mx-6 mx-3 py-3 justify-between items-center backdrop-blur-sm'>
                        <div className=" hidden md:flex items-center gap-4">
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

                        <Link
                            href="/"
                            className="flex items-center md:hidden ml-10 gap-1 group transition-transform duration-200 hover:scale-105"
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
                                    src="/logo1.png"
                                    alt="Neam logo"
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

                    <div className='md:mx-6 mx-3 relative'>
                        {/* Low Credits Warning */}
                        {(credits! < 2) && (
                            <div className='mb-8 relative w-fit m-auto'>
                                <div className='absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-xl'></div>
                                <div className='relative bg-white/80 flex justify-center dark:bg-gray-900/80 backdrop-blur-3xl border border-gray-200/50 dark:border-gray-700/50 rounded-3xl px-8 py-2 text-center shadow-2xl'>

                                    <p className='text-gray-600 text-sm dark:text-gray-300 md:text-base'>
                                        Access the most advanced version and create without limits.
                                        <Link href="/pricing" className=" mx-1 text-blue-400 font-bold hover:text-blue-500">
                                            Buy Credits
                                        </Link>
                                    </p>

                                </div>
                            </div>
                        )}

                        {/* Free Usage Indicator */}
                        {/* {IMAGE_GENERATION_COST === "Free" && (
                            <div className='mb-6 max-w-2xl mx-auto'>
                                <div className='bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4'>
                                    <div className='flex items-center gap-3'>
                                        <div className='p-2 bg-green-100 dark:bg-green-800 rounded-lg'>
                                            <Sparkles className='w-4 h-4 text-green-600 dark:text-green-400' />
                                        </div>
                                        <div>
                                            <h4 className='text-green-800 dark:text-green-200 font-medium'>
                                                Free Generation Available
                                            </h4>
                                            <p className='text-sm text-green-700 dark:text-green-300'>
                                                You have {2 - imageEditUsed} free V1 generation{2 - imageEditUsed !== 1 ? 's' : ''} remaining today
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )} */}

                        {/* Main Title */}
                        <div className="text-center my-12">
                            <h1 className='text-3xl mt-5 md:text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent mb-4'>
                                Generate Thumbnail
                            </h1>
                            <p className="md:text-lg text-sm text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                                Enter your video title, and let AI design your next viral thumbnail
                            </p>
                        </div>

                        {/* Form Container */}
                        <div className='max-w-4xl mx-auto'>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                    <div className='relative group'>
                                        {/* <div className='absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-300'></div> */}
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
                                                                    className="
                                                                                !text-lg
                                                                                !bg-transparent
                                                                                !border-none
                                                                                !ring-0
                                                                                !shadow-none
                                                                                !outline-none
                                                                                focus:!ring-0
                                                                                focus:!border-none
                                                                                focus:!shadow-none
                                                                                p-7
                                                                            "/>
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
                                                            {/* <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/10 to-blue-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div> */}
                                                            <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                                <TextIcon className="w-4 h-4" />
                                                                <span className='hidden sm:block'>Text</span>
                                                                {(form.watch("includeText") !== "auto" || form.watch("textOnThumbnail") !== "") && (
                                                                    <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                                                                )}
                                                            </div>
                                                        </PopoverTrigger>
                                                        <PopoverContent className='md:w-96 w-80 p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                                                            <FormField
                                                                control={form.control}
                                                                name="includeText"
                                                                render={({ field }) => (
                                                                    <FormItem>
                                                                        <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                                                            <TextIcon className="w-4 h-4" />
                                                                            Text on Thumbnail
                                                                            <InfoTooltip content="Control if text appears on your thumbnail. 'Auto' lets AI decide based on your video title." />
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
                                                                                className='h-12 rounded-xl md:text-base text-sm border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800'
                                                                                placeholder="Custom text on thumbnail..."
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
                                                            <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                                <User className="w-4 h-4" />
                                                                <span className='hidden sm:block'>Face</span>
                                                                {(form.watch("includePerson") !== "auto" || form.watch("faceImage")) && (
                                                                    <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                                                                )}
                                                            </div>
                                                        </PopoverTrigger>
                                                        <PopoverContent className='md:w-96 w-80 p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                                                            <FormField
                                                                control={form.control}
                                                                name="includePerson"
                                                                render={({ field }) => (
                                                                    <FormItem>
                                                                        <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                                                            <User className="w-4 h-4" />
                                                                            Include Person
                                                                            <InfoTooltip content="Choose how people appear in your thumbnail. Auto lets AI decide based on your content." />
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

                                                            {/* Face Upload - Only available in V2 */}
                                                            {form.watch("modelVersion") === "V1" ? (
                                                                <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg">
                                                                            <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                                                        </div>
                                                                        <div className="flex-1">
                                                                            <h4 className="text-blue-800 dark:text-blue-200 font-semibold mb-1">
                                                                                Custom Face Available in Higher Version
                                                                            </h4>
                                                                            <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                                                                                Use your own face in the thumbnails—available in V2.
                                                                            </p>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => window.location.href = '/pricing'}
                                                                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                                                                            >
                                                                                Upgrade Now
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <FormField
                                                                    control={form.control}
                                                                    name="faceImage"
                                                                    render={({ field }) => (
                                                                        <FormItem className="mt-6">
                                                                            <FormLabel className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                                                Custom Face Image
                                                                                <InfoTooltip
                                                                                    content={
                                                                                        <div className="flex flex-col gap-3">
                                                                                            <p>Upload a clear face image for your thumbnail:</p>
                                                                                            <div className="grid grid-cols-2 gap-2">
                                                                                                <div className="flex flex-col items-center">
                                                                                                    <Image src="/face-examples/good.jpg" width={100} height={100} alt="Good example" className="rounded-md" />
                                                                                                    <span className="text-xs text-green-400 mt-1">✓ Clear face</span>
                                                                                                </div>
                                                                                                <div className="flex flex-col items-center">
                                                                                                    <Image src="/face-examples/bad-blur.jpeg" width={100} height={100} alt="Blurry example" className="rounded-md" />
                                                                                                    <span className="text-xs text-red-400 mt-1">✗ Too blurry</span>
                                                                                                </div>
                                                                                                <div className="flex flex-col items-center">
                                                                                                    <Image src="/face-examples/good-lighting.png" width={100} height={100} alt="Good lighting" className="rounded-md" />
                                                                                                    <span className="text-xs text-green-400 mt-1">✓ Good lighting</span>
                                                                                                </div>
                                                                                                <div className="flex flex-col items-center">
                                                                                                    <Image src="/face-examples/bad-multiple.jpeg" width={100} height={100} alt="Multiple faces" className="rounded-md" />
                                                                                                    <span className="text-xs text-red-400 mt-1">✗ Multiple faces</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    }
                                                                                />
                                                                            </FormLabel>
                                                                            <FormControl>
                                                                                <div
                                                                                    className={`relative mt-3 border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center h-40 transition-all duration-300 ${field.value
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
                                                                                        if (file) {
                                                                                            const validation = validateImageFile(file);
                                                                                            if (!validation.isValid) {
                                                                                                // You can use toast or form.setError to show the error
                                                                                                form.setError('faceImage', { message: validation.error });
                                                                                                return;
                                                                                            }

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
                                                                                                onClick={() => {
                                                                                                    field.onChange(null);
                                                                                                    form.clearErrors('faceImage');
                                                                                                }}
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
                                                                                            <p className="text-xs text-gray-500 mb-1">or</p>
                                                                                            <label htmlFor="face-upload" className="cursor-pointer">
                                                                                                <span className="px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-xl transition-colors font-medium">
                                                                                                    Choose File
                                                                                                </span>
                                                                                                <input
                                                                                                    id="face-upload"
                                                                                                    type="file"
                                                                                                    accept="image/jpeg,image/jpg,image/png,image/webp"
                                                                                                    className="hidden"
                                                                                                    onChange={(e) => {
                                                                                                        const file = e.target.files?.[0];
                                                                                                        if (file) {
                                                                                                            const validation = validateImageFile(file);
                                                                                                            if (!validation.isValid) {
                                                                                                                form.setError('faceImage', { message: validation.error });
                                                                                                                // Clear the input
                                                                                                                e.target.value = '';
                                                                                                                return;
                                                                                                            }

                                                                                                            const reader = new FileReader();
                                                                                                            reader.onload = (event) => {
                                                                                                                field.onChange(event.target?.result);
                                                                                                                form.clearErrors('faceImage');
                                                                                                            };
                                                                                                            reader.readAsDataURL(file);
                                                                                                        }
                                                                                                    }}
                                                                                                />
                                                                                            </label>
                                                                                            <p className="text-xs text-gray-500 mt-2">JPEG, PNG, WebP • Max 5MB</p>
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            </FormControl>
                                                                            <FormMessage />
                                                                        </FormItem>
                                                                    )}
                                                                />
                                                            )}
                                                        </PopoverContent>
                                                    </Popover>
                                                    {/* Style Popup */}
                                                    <Popover>
                                                        <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                                                            <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                                <Palette className="w-4 h-4" />
                                                                <span className='hidden sm:block'>Style</span>
                                                                {(form.watch("style") !== "auto") && (
                                                                    <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                                                                )}
                                                            </div>
                                                        </PopoverTrigger>
                                                        <PopoverContent className='md:w-[600px] w-96 p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl max-h-[80vh] md:overflow-y-auto overflow-y-scroll'>
                                                            <FormField
                                                                control={form.control}
                                                                name="style"
                                                                render={({ field }) => (
                                                                    <FormItem>
                                                                        <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                                                                            <Palette className="w-4 h-4" />
                                                                            Choose Style
                                                                            <InfoTooltip content="Click a style tile below to apply it to your thumbnail" />
                                                                        </FormLabel>
                                                                        <div className="grid md:grid-cols-3 grid-cols-2 gap-4">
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
                                                            <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                                <Crop className="w-4 h-4" />
                                                                <span className='hidden sm:block'>{form.watch("aspectRatio") || "16:9"}</span>
                                                                {(form.watch("aspectRatio") !== "16:9") && (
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
                                                                        <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                                                                            <Crop className="w-4 h-4" />
                                                                            Aspect Ratio
                                                                            <InfoTooltip content="Click 16:9 for YouTube, 1:1 for Instagram post, 9:16 for reels or tiktok." />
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
                                                                    <span>{form.watch("modelVersion")}</span>
                                                                    {(form.watch("modelVersion") !== "V2") && (
                                                                        <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                                                                    )}
                                                                </div>
                                                            </PopoverTrigger>
                                                            <PopoverContent className='w-[320px] p-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                                                                <FormField
                                                                    control={form.control}
                                                                    name="modelVersion"
                                                                    render={({ field }) => (
                                                                        <FormItem>
                                                                            <FormLabel className="text-base font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                                                                Model Version
                                                                                <InfoTooltip content="V1: Basic & fast. V2: Advanced & High quality." />
                                                                            </FormLabel>
                                                                            <div className="space-y-1">
                                                                                {[
                                                                                    ["V2", "V2"],
                                                                                    ["V1", "V1"],
                                                                                ].map(([value, label]) => (
                                                                                    <div key={value} onClick={() => {
                                                                                        if ((credits || 0) <= 0 && value === "V2") {
                                                                                            window.location.href = '/pricing';
                                                                                            return;
                                                                                        }
                                                                                        field.onChange(value);
                                                                                        setMODEL_VERSION(value);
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
                                                            <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                                <Settings className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                                                                {(form.watch("customInstructions") !== "") && (
                                                                    <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                                                                )}
                                                            </div>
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
                                                                            <InfoTooltip content="Provide any extra details or specific requirements." />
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
                                                    disabled={
                                                        isLoading ||
                                                        (session?.user.credits! < 0) || showLimitMessage
                                                    }
                                                    className={`group relative overflow-hidden font-semibold w-full md:w-fit mt-3 md:mt-0 text-lg px-8 py-4 rounded-2xl transition-all duration-300 ${isLoading || (session?.user.credits! < 0) || showLimitMessage
                                                        ? 'opacity-50 cursor-not-allowed bg-gray-500 dark:bg-gray-700'
                                                        : 'bg-blue-600 hover:bg-blue-700 shadow-xl hover:shadow-2xl hover:shadow-purple-500/25 hover:scale-[1.02] active:scale-[0.98]'
                                                        }`}
                                                    type="submit"
                                                >
                                                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                                    <span className='flex justify-center items-center gap-3'>
                                                        <Wand2 className="w-5 h-5" />
                                                        Generate
                                                        <span className='flex gap-1 items-center opacity-90 bg-white/20 text-sm rounded-lg px-2 py-1'>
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

                        {/* Error Messages */}
                        {uploadErrors.length > 0 && (
                            <div className='my-6 max-w-4xl mx-auto'>
                                <div className='bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4'>
                                    <div className='flex items-start gap-3'>
                                        {/* <X className='w-5 h-5 text-red-500 mt-0.5 flex-shrink-0' /> */}
                                        <div>
                                            <h4 className='text-red-800 dark:text-red-200 font-medium mb-1'>{uploadErrors[0].title}</h4>
                                            <ul className='text-sm text-red-700 dark:text-red-300 space-y-1'>
                                                {/* {uploadErrors.map((error, idx) => (
                                                  <li key={idx}>• {error}</li>
                                                ))} */}
                                                {uploadErrors[0].message}
                                            </ul>
                                        </div>
                                        <button
                                            onClick={() => setUploadErrors([])}
                                            className='ml-auto text-red-400 hover:text-red-600 transition-colors'
                                            aria-label="Dismiss errors"
                                        >
                                            <X className='w-4 h-4' />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Generated Image */}
                        {(!isLoading && generatedCompressedImage.length > 1) && (
                            <div className='my-16 flex items-center justify-center'>
                                <div className='w-full max-w-2xl'>
                                    <div className={`relative group ${generatedImageData?.aspectRatio == '1:1'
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

                                        {/* <div className='absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 via-transparent to-transparent p-6'>
                                        </div> */}
                                    </div>
                                    <GeneratedImgBtns generatedOriginalImage={generatedOriginalImage} />
                                </div>
                            </div>
                        )}

                        {/* Explore Section */}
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

export default page