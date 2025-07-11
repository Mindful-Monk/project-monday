"use client"
import React, { useState } from 'react'
import { number, string, z } from "zod"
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
import { ArrowDownToLine, Crop, Sparkles, TextIcon, UploadIcon, X, Wand2, Palette, User, Settings, Lock } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
import ImagePopupGeneratedImage from '@/components/ImagePopupGeneratedImage'
import formatTimestamp from '@/lib/formatTimestamp'
import handleDownload from '@/lib/handleDownload'
import { useToast } from '@/context/ToastContext'
import Link from 'next/link'

const Demo = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<z.infer<typeof formSchema>>()
    const [generatedImageData, setGeneratedImageData] = useState<z.infer<typeof formSchema>>()
    const [progress, setProgress] = useState(0);
    const [selectedTitle, setSelectedTitle] = useState("I Surprised My Mom With Her Dream House")
    const [selectedTitleId, setSelectedTitleId] = useState(1)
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
    })

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            videoTitle: "thahahha",
            includeText: "auto",
            textOnThumbnail: "",
            includePerson: "auto",
            style: "auto",
            aspectRatio: "16:9",
            customInstructions: "",
            modelVersion: "V1",
        },
    })

    async function onSubmit(data: z.infer<typeof formSchema>) {
        setProgress(0);
        setIsLoading(true);
        const imageData = mockData[selectedTitleId - 1]

        const interval = setInterval(() => {
            setProgress((prev) => {
                let newProgress = prev + 1;
                if (newProgress >= 100) {
                    clearInterval(interval);
                    setGeneratedImageData(imageData)
                    const randomImage = imageData.image[Math.floor(Math.random() * imageData.image.length)]
                    setGeneratedOriginalImage(randomImage);
                    setGeneratedCompressedImage(randomImage);
                    return 100;
                }
                return newProgress;
            });
        }, 50);

        try {

            // Simulate an async operation (if any)
            await new Promise((resolve) => setTimeout(resolve, 50 * 100));
        } catch (error) {
            const message = 'Internal server error. Please try again.';
            toast.showError(message);
        } finally {
            clearInterval(interval); // Ensure interval is cleared
            await new Promise((resolve) => setTimeout(resolve, 400)); // Add small delay
            setProgress(100); // Ensure progress is set to 100
            setIsLoading(false); // End the loading state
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

    const ModelVersionOption = ({ value, label, isSelected, onClick }: any) => (
        <div
            className={`relative flex flex-col items-center gap-3 cursor-pointer transition-all duration-300 transform hover:scale-105 ${isSelected ? "opacity-100" : "opacity-70 hover:opacity-90"
                }`}
            onClick={onClick}
        >
            <div
                className={`relative border-2 rounded-xl p-4 transition-all duration-300 backdrop-blur-sm min-w-[90px] ${isSelected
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


    const mockData = [

        {
            id: 1,
            videoTitle: "I Surprised My Mom With Her Dream House",
            image: [
                "/demoImg/mom/I Surprised My Mom With Her Dream House _emotional_-neamx (2).webp",
                "/demoImg/mom/I Surprised My Mom With Her Dream House _emotional_-neamx (1).webp",
                "/demoImg/mom/I Surprised My Mom With Her Dream House _emotional_-neamx.webp",
                "/demoImg/mom/I Surprised My Mom With Her Dream House-neamx.webp",
            ],
            includeText: "auto",
            textOnThumbnail: "",
            includePerson: "auto",
            style: "auto",
            aspectRatio: "16:9",
            customInstructions: "",
            modelVersion: "V2",

        },
        
        {
            id: 2,
            videoTitle: "Visiting Burj Khalifa in Dubai",
            image: [
                "/demoImg/burjKhalifa/neamx (59) copy 2.webp",
                "/demoImg/burjKhalifa/I visited burj khalifa in dubai-neamx (2).webp",
                "/demoImg/burjKhalifa/I visited burj khalifa in dubai-neamx.webp",
                "/demoImg/burjKhalifa/neamx (59).webp",
                "/demoImg/burjKhalifa/neamx (59) copy.webp",
                "/demoImg/burjKhalifa/I visited burj khalifa in dubai-neamx (1).webp",
            ],
            includeText: "auto",
            textOnThumbnail: "",
            includePerson: "auto",
            style: "auto",
            aspectRatio: "16:9",
            customInstructions: "",
            modelVersion: "V2",

        },

        {
            id: 3,
            videoTitle: "I Stayed in MrBeast's Nuclear Bunker",
            image: [
                "/demoImg/bunker/Unknown-120.webp",
                "/demoImg/bunker/I Stayed in MrBeast's Nuclear Bunker-neamx.webp",
                "/demoImg/bunker/I Stayed in MrBeast's Nuclear Bunker-neamx (1).webp",
                "/demoImg/bunker/I Stayed in MrBeast's Nuclear Bunker-neamx (2).webp",
                "/demoImg/bunker/I Stayed in MrBeast's Nuclear Bunker-neamx (3).webp",
                "/demoImg/bunker/I Stayed in MrBeast's Nuclear Bunker-neamx (4).webp",
                "/demoImg/bunker/I Stayed in MrBeast's Nuclear Bunker-neamx (5).webp",
                "/demoImg/bunker/I Stayed in MrBeast's Nuclear Bunker-neamx (6).webp",
                "/demoImg/bunker/I Stayed in MrBeast's Nuclear Bunker-neamx (7).webp",
            ],
            includeText: "auto",
            textOnThumbnail: "",
            includePerson: "auto",
            style: "auto",
            aspectRatio: "16:9",
            customInstructions: "",
            modelVersion: "V2",

        },

        {
            id: 4,
            videoTitle: "The Dark Truths of Elon Musk",
            image: [
                "/demoImg/The dark side of elon musk.webp",
                "/demoImg/The Dark Truths of Elon Musk-neamx.webp",
                "/demoImg/The Dark history of Elon Musk-neamx.webp",
                "/demoImg/The Dark history of Elon Musk-neamx (2) (1).webp",
                "/demoImg/The Dark history of Elon Musk-neamx (1).webp",
            ],
            includeText: "auto",
            textOnThumbnail: "",
            includePerson: "auto",
            style: "auto",
            aspectRatio: "16:9",
            customInstructions: "",
            modelVersion: "V2",

        },


        {
            id: 5,
            videoTitle: "Giving $50,000 To A Homeless Family",
            image: [
                "/demoImg/givingmoney/Giving $50,000 To A Homeless Family-neamx (4).webp",
                "/demoImg/givingmoney/Giving $50,000 To A Homeless Family-neamx (5).webp",
                "/demoImg/givingmoney/Giving $50,000 To A Homeless Family-neamx (6).webp",
                "/demoImg/givingmoney/neamx (59).webp",
            ],
            includeText: "auto",
            textOnThumbnail: "",
            includePerson: "auto",
            style: "auto",
            aspectRatio: "16:9",
            customInstructions: "",
            modelVersion: "V2",

        },
    ]

    return (
        <div className='max-w-7xl mx-auto'>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <div className='relative group'>
                        {/* <div className='absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-300'></div> */}
                        <div className='relative bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-3xl p-8 shadow-2xl'>
                            {/* Video Title Input */}
                            <div className='text-left md:mx-4 mx-3 text-sm opacity-50' >
                                Video Title:
                            </div>

                            <FormField
                                control={form.control}
                                name="videoTitle"
                                render={({ field }) => (
                                    <FormItem className="md:mb-8 mb-3">
                                        <FormControl>
                                            <div className="relative">
                                                <Input
                                                    placeholder="The Dark Truths of Bill Gates"
                                                    {...field}
                                                    value={selectedTitle}
                                                    className="
                                                                                !md:text-lg
                                                                                !text-sm
                                                                                !pointer-events-none
                                                                                !bg-transparent
                                                                                !border-none
                                                                                !ring-0
                                                                                !shadow-none
                                                                                !outline-none
                                                                                focus:!ring-0
                                                                                focus:!border-none
                                                                                focus:!shadow-none
                                                                                !md:py-7
                                                                            "/>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className='text-left md:mx-4 mx-2 my-2 text-sm opacity-50' >
                                Try these video titles for free:
                            </div>


                            <div className='gap-1 md:m-4 border-b mb-4 pl-2 text-left md:max-w-full overflow-hidden break-inside-avoid pb-10 flex flex-wrap'>
                                {mockData.map((item, index) => (
                                    <span
                                        onClick={() => (setSelectedTitle(item.videoTitle), setSelectedTitleId(item.id))}
                                        key={index}
                                        className={`border md:p-3 py-3 px-2 md:text-sm text-xs rounded-xl whitespace-nowrap transition-all duration-300 dark:hover:text-blue-300 dark:hover:bg-blue-900/30 hover:bg-blue-50 hover:text-blue-700 hover:cursor-pointer hover:shadow-md ${selectedTitle === item.videoTitle
                                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                            }`}
                                    >{item.videoTitle}
                                    </span>
                                ))}
                            </div>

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
                                                        </FormLabel>
                                                        <div className="grid pointer-events-none grid-cols-3 gap-3 mt-4">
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
                                                                className='
                                                                                !ring-0
                                                                                !shadow-none
                                                                                !outline-none
                                                                                focus:!ring-0
                                                                                focus:!shadow-none
                                                                                h-12 rounded-xl md:text-base text-sm border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800'
                                                                placeholder="Custom text for thumbnail..."
                                                                readOnly
                                                                {...field}
                                                            />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <div className="p-6 text-center">
                                                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                </div>
                                                {/* <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                                    Premium Feature
                                                </h3> */}
                                                <p className="text-gray-600 dark:text-gray-300 mb-6">
                                                    Login to access all features
                                                </p>
                                                <Link href="/dashboard" >
                                                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-colors">
                                                    Log in
                                                </button>
                                                </Link>
                                            </div>
                                        </PopoverContent>
                                    </Popover>

                                    {/* Face Popup */}
                                    <Popover>
                                        <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                                            <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                <User className="w-4 h-4" />
                                                <span className='hidden sm:block'>Face</span>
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
                                                        </FormLabel>
                                                        <div className="grid pointer-events-none grid-cols-3 gap-3 mt-4">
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
                                                                className={`relative mt-3 border-2 border-dashed pointer-events-none rounded-2xl p-6 flex flex-col items-center justify-center h-40 transition-all duration-300 ${field.value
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
                                             <div className="p-6 text-center">
                                                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                </div>
                                                <p className="text-gray-600 dark:text-gray-300 mb-6">
                                                    Login to access all features
                                                </p>
                                                <Link href="/dashboard" >
                                                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-colors">
                                                    Log in
                                                </button>
                                                </Link>
                                            </div>
                                        </PopoverContent>
                                    </Popover>

                                    {/* Style Popup */}
                                    <Popover>
                                        <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                                            <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                                                <Palette className="w-4 h-4" />
                                                <span className='hidden sm:block'>Style</span>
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
                                                        </FormLabel>
                                                        <div className="grid pointer-events-none md:grid-cols-3 grid-cols-2 gap-4">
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
                                            <div className="p-6 text-center">
                                                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                </div>
                                                <p className="text-gray-600 dark:text-gray-300 mb-6">
                                                    Login to access all features
                                                </p>
                                                <Link href="/dashboard" >
                                                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-colors">
                                                    Log in
                                                </button>
                                                </Link>
                                            </div>
                                        </PopoverContent>
                                    </Popover>

                                    {/* Aspect Ratio Popup */}
                                    <Popover>
                                        <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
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
                                                        <div className="flex pointer-events-none justify-center gap-8">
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
                                            <div className="p-6 text-center">
                                                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                </div>
                                                <p className="text-gray-600 dark:text-gray-300 mb-6">
                                                    Login to access all features
                                                </p>
                                                <Link href="/dashboard" >
                                                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-colors">
                                                    Log in
                                                </button>
                                                </Link>
                                            </div>
                                        </PopoverContent>
                                    </Popover>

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
                                                            readOnly
                                                                className="
                                                                                !ring-0
                                                                                !shadow-none
                                                                                !outline-none
                                                                                focus:!ring-0
                                                                                focus:!shadow-none
                                                                mt-3 min-h-[100px] resize-none rounded-xl border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:border-blue-400 focus:ring-blue-400"
                                                                placeholder="Add specific details like 'make background green' or 'add glowing effects'..."
                                                                {...field}
                                                            />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <div className="p-6 text-center">
                                                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                </div>
                                                <p className="text-gray-600 dark:text-gray-300 mb-6">
                                                    Login to access all features
                                                </p>
                                                <Link href="/dashboard" >
                                                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-colors">
                                                    Log in
                                                </button>
                                                </Link>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>

                                {/* Generate Button */}
                                <button

                                    className={`group relative overflow-hidden font-semibold w-full md:w-fit mt-3 md:mt-0 text-lg px-8 py-4 rounded-2xl transition-all duration-300 ${isLoading
                                        ? 'opacity-50 cursor-not-allowed bg-gray-400'
                                        : 'bg-blue-700 text-white shadow-lg hover:shadow-xl hover:scale-105'
                                        }`}
                                    type="submit"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                    <span className='flex justify-center items-center gap-3'>
                                        <Wand2 className="w-5 h-5" />
                                        Generate
                                        <span className='flex gap-1 items-center opacity-90 bg-white/20 text-sm rounded-lg px-2 py-1'>
                                            <Sparkles className="w-4 h-4" />
                                            Free
                                        </span>
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </Form>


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

        </div>

    )

}

export default Demo