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
import { ArrowDownToLine, ArrowUpFromLine, Crop, Ellipsis, Images, SmilePlus, Sparkle, Sparkles, TextIcon, UploadIcon, X, Zap } from 'lucide-react'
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
            // IMAGE_GENERATION_COST = 2
            setIMAGE_GENERATION_COST(IMAGE_GENERATION_COST)

        } else {
            afterInterval = 1000;
            setIMAGE_GENERATION_COST(3)
        }


        const interval = setInterval(() => {
            setProgress((prev) => {
                // let newProgress = prev + (Math.random() * 10);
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
            // console.log("This is uploadedImgUrl in generate Img client side: ", uploadedImgUrl)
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
            //     console.log("THis is the form data sending from client to api: ", {data})
            //     const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/generatePrompt`, { data })
            // console.log("THis is chagpt image input res: ", res)
            // console.log("THis is chagpt image input res.data.reply: ", res.data.reply)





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
                className={`flex items-center justify-center p-3 rounded-xl cursor-pointer transition-all ${isSelected ? 'bg-blue-600' : 'bg-zinc-800 border border-zinc-700'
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
                className={`relative flex flex-col m-1  items-center justify-center cursor-pointer transition-all`}
                onClick={onClick}
            >
                <div
                    className={`w-32 h-fit rounded-lg overflow-hidden mb-2 ${isSelected ? 'ring-2 ring-blue-500' : ''
                        }`}
                >
                    <div className="w-full h-full bg-zinc-800">
                        <img src={img} height={720} width={1080} alt="" />
                    </div>
                </div>
                <div className="text-sm font-medium">{label}</div>
            </div>
        );
    };

    const PersonOption = ({ value, label, isSelected, onClick }: any) => {
        return (
            <div
                className={`flex items-center justify-center p-3 rounded-xl cursor-pointer transition-all ${isSelected ? 'bg-blue-600' : 'bg-zinc-800 border border-zinc-700'
                    }`}
                onClick={onClick}
            >
                <div className="text-sm font-medium">{label}</div>
            </div>
        );
    };

    const AspectRatioOption = ({ ratio, label, isSelected, onClick }: any) => (
        <div
            className={`flex flex-col items-center gap-2 cursor-pointer transition-all ${isSelected ? "opacity-100" : "opacity-50 hover:opacity-75"
                }`}
            onClick={onClick}
        >
            <div
                className={`border ${isSelected ? "border-blue-500" : "border-zinc-400"
                    } rounded-sm p-[0.18rem]`}
            >
                {ratio === "9:16" && (
                    <div className="w-4 h-6"></div>
                )}
                {ratio === "1:1" && <div className="w-5 h-5"></div>}
                {ratio === "16:9" && (
                    <div className="w-6 h-4"></div>
                )}
            </div>
            <span className="text-sm text-zinc-300">{label}</span>
        </div>
    );


    const ModelVersionOption = ({ value, label, isSelected, onClick, }: any) => (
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
                        : "border-gray-500/50 bg-gray-700/30 hover:border-gray-400 hover:bg-gray-700/50"
                }`}
            >
                <div className="flex flex-col text-xs items-center gap-1">
                    <div className={`transition-colors ${isSelected ? "text-purple-300" : "text-gray-400"}`}>
                        {label === "V1"? "V1": "V2"}
                    </div>
                </div>
                
            </div>
            
        </div>
    );


    const data = {
        videoTitle: "",
        includeText: "auto",
        textOnThumbnail: "",
        includePerson: "auto",
        style: "auto",
        aspectRatio: "16:9",
        customInstructions: ""
    }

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
            <div className='relative text-sm min-h-screen'>

                {/* Header */}

                <div className='flex  mx-4 my-4 justify-between items-center'>
                    <Breadcrumb className='w-fit hidden md:block' >
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbLink href="/dashboard">Thumbnail</BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbPage>Generate</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                    <div className='md:hidden' >

                    </div>
                    <Link href='/pricing'>
                        <button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:bg-gradient-to-br hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] transition delay-50 duration-200 hover:cursor-pointer text-white py-2 rounded-4xl px-5 flex gap-2'>
                            <span className='text-sm flex items-center gap-1'> <Sparkles width={17} />{session?.user.credits}</span>

                            <span className='text-sm opacity-40 flex items-center gap-2'>|</span>
                            <span className='text-sm flex items-center gap-2'> Upgrade</span>
                        </button>
                    </Link>

                </div>



                <div className='m-4 border relative border-[#02070d]'>
                {credits! < 2 && (
                            <div className='mb-8'>
                                <div className='relative max-w-2xl mx-auto'>
                                    <div className='absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-xl'></div>
                                    <div className='relative bg-gray-900/60 backdrop-blur-3xl border border-gray-600/40 rounded-3xl p-6 text-center shadow-2xl'>
                                        <div className='flex items-center justify-center gap-3 mb-3'>
                                            <div className='p-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl'>
                                                <Zap className='w-5 h-5 text-yellow-400' />
                                            </div>
                                            <span className='text-lg font-semibold text-white'>Buy Credits</span>
                                        </div>
                                        <p className='text-gray-300 mb-4'>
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
                    {/* {currentPlan === "Free" &&
                        <p className='text-center border p-5 md:w-fit w-5/6 m-auto rounded-2xl bg-[#5D5D5D29]' >You’ve reached your <span className='text-red-400'>free limit.</span> Upgrade now to generate more thumbnails. <span className='text-blue-400' ><Link href='/pricing'>See plans </Link></span></p>
                    } */}
                    <h1 className='text-center text-4xl font-extrabold mt-10' >Generate Thumbnail</h1>
                    <div className='sticky z-40 top-4 w-full'>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                <div className='shadow-2xl bg-zinc-800/90 rounded-4xl backdrop-blur-sm p-3 mt-6 sm:mt-10 mx-4 sm:mx-10 lg:mx-60 mb-0'>
                                    {/* Video Title Input */}
                                    <FormField
                                        control={form.control}
                                        name="videoTitle"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <Input
                                                        placeholder="Enter video title"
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
                                                "
                                                    />

                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className='flex text-sm justify-between items-center mx-1' >
                                        <div className='flex gap-1 mt-5' >

                                            {/* text popup */}
                                            <Popover>
                                                <PopoverTrigger className='data-[state=open]:bg-[#5D5D5D70] data-[state=open]: rounded-4xl hover:bg-[#5D5D5D] px-6 py-2 h-fit hover:cursor-pointer bg-[#5D5D5D60] flex items-center gap-2 font-bold' > <TextIcon width={15} />  <span className='hidden md:block' >  Text </span> </PopoverTrigger>
                                                <PopoverContent className='translate-x-2/5 w-96'>
                                                    <FormField
                                                        control={form.control}
                                                        name="includeText"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <div className="flex items-center">
                                                                    <FormLabel>Text on Thumbnail</FormLabel>
                                                                    {/* <InfoTooltip content="Specify if and how you want person to appear in your generated thumbnail." /> */}
                                                                </div>
                                                                <div className="grid grid-cols-4 gap-2 my-2">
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
                                                            <FormItem>
                                                                <FormControl>
                                                                    <Input
                                                                        className='p-7 mt-3'
                                                                        placeholder="Enter text you want on thumbnail"
                                                                        {...field}
                                                                    />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </PopoverContent>
                                            </Popover>

                                            <div className=' border' ></div>

                                            {/* face popup */}
                                            <Popover>
                                                <PopoverTrigger className='data-[state=open]:bg-[#5D5D5D70] data-[state=open]: rounded-4xl hover:bg-[#5D5D5D] px-6 py-2 h-fit hover:cursor-pointer bg-[#5D5D5D60] flex items-center gap-2 font-bold' > <SmilePlus width={15} />  <span className='hidden md:block' >  Face </span> </PopoverTrigger>
                                                <PopoverContent className='translate-x-2/5' >
                                                    <FormField
                                                        control={form.control}
                                                        name="includePerson"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <div className="flex items-center">
                                                                    <FormLabel>Include Person</FormLabel>
                                                                    {/* <InfoTooltip content="Specify if and how you want person to appear in your generated thumbnail." /> */}
                                                                </div>
                                                                <div className="grid grid-cols-4 gap-2 mt-2">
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

                                                    {/* Custom Face Image Input */}
                                                    <FormField
                                                        control={form.control}
                                                        name="faceImage"
                                                        render={({ field }) => (
                                                            <FormItem className="mt-6">
                                                                <div className="flex items-center">
                                                                    <FormLabel>Custom Face Image</FormLabel>
                                                                    {/* <InfoTooltip
                                                            content={
                                                                <div className="flex flex-col gap-3">
                                                                <p>Upload a clear face image for your thumbnail:</p>
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    <div className="flex flex-col items-center">
                                                                    <Image src="/face-examples/good.jpg" width={100} height={100} alt="Good example" className="rounded-md" />
                                                                    <span className="text-xs text-green-400 mt-1">✓ Clear face</span>
                                                                    </div>
                                                                    <div className="flex flex-col items-center">
                                                                    <Image src="/face-examples/bad-blur.jpg" width={100} height={100} alt="Blurry example" className="rounded-md" />
                                                                    <span className="text-xs text-red-400 mt-1">✗ Too blurry</span>
                                                                    </div>
                                                                    <div className="flex flex-col items-center">
                                                                    <Image src="/face-examples/good-lighting.jpg" width={100} height={100} alt="Good lighting" className="rounded-md" />
                                                                    <span className="text-xs text-green-400 mt-1">✓ Good lighting</span>
                                                                    </div>
                                                                    <div className="flex flex-col items-center">
                                                                    <Image src="/face-examples/bad-multiple.jpg" width={100} height={100} alt="Multiple faces" className="rounded-md" />
                                                                    <span className="text-xs text-red-400 mt-1">✗ Multiple faces</span>
                                                                    </div>
                                                                </div>
                                                                </div>
                                                            }
                                                            /> */}
                                                                </div>
                                                                <FormControl>
                                                                    <div
                                                                        className={` relative mt-2 border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center h-36 transition-colors ${field.value ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-700 bg-zinc-800'
                                                                            }`}
                                                                        onDragOver={(e) => {
                                                                            e.preventDefault();
                                                                            e.currentTarget.classList.add('border-blue-500', 'bg-blue-500/10');
                                                                        }}
                                                                        onDragLeave={(e) => {
                                                                            e.preventDefault();
                                                                            if (!field.value) {
                                                                                e.currentTarget.classList.remove('border-blue-500', 'bg-blue-500/10');
                                                                                e.currentTarget.classList.add('border-zinc-700', 'bg-zinc-800');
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
                                                                                        faceImage: imageValue, // or new image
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
                                                                                    className="rounded-md"
                                                                                />
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => field.onChange(null)}
                                                                                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                                                                >
                                                                                    <X size={16} />
                                                                                </button>
                                                                            </div>
                                                                        ) : (
                                                                            <>
                                                                                {/* "Soon" overlay */}
                                                                                {/* <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10 pointer-events-none">
                                                                                    <p className="text-white text-lg font-bold">Soon</p>
                                                                                </div> */}
                                                                                <div className="flex flex-col items-center">
                                                                                    <UploadIcon className="mb-2 text-zinc-400" />
                                                                                    <p className="text-sm text-zinc-400">Drag & drop your face image here</p>
                                                                                    <p className="text-xs text-zinc-500">or</p>
                                                                                    <label htmlFor="face-upload" className="mt-2 cursor-pointer">
                                                                                        <span className="px-4 py-2 text-sm bg-zinc-700 hover:bg-zinc-600 rounded-md transition-colors">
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
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </PopoverContent>
                                            </Popover>

                                            <div className=' border' ></div>

                                            {/* style popup */}
                                            <Popover>
                                                <PopoverTrigger className='data-[state=open]:bg-[#5D5D5D70] data-[state=open]: rounded-4xl hover:bg-[#5D5D5D] px-6 py-2 h-fit hover:cursor-pointer bg-[#5D5D5D60] flex items-center gap-2 font-bold' > <Images width={15} />  <span className='hidden md:block' >  Style </span> </PopoverTrigger>
                                                <PopoverContent className='translate-x-2/5 w-max' >
                                                    <FormField
                                                        control={form.control}
                                                        name="style"
                                                        render={({ field }) => (
                                                            <FormItem className="mb-7">
                                                                <div className="flex items-center ">
                                                                    <FormLabel>Style</FormLabel>
                                                                    {/* <InfoTooltip content="Choose the artistic style for your generated thumbnail." /> */}
                                                                </div>
                                                                <div className=" grid grid-cols-2 md:grid-cols-4 w-auto overflow-x-scroll gap-4">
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

                                            <div className=' border' ></div>


                                            {/* Aspect Ratio popup */}
                                            <Popover>
                                                <PopoverTrigger className='data-[state=open]:bg-[#5D5D5D70] data-[state=open]: rounded-4xl hover:bg-[#5D5D5D] px-6 py-2 h-fit hover:cursor-pointer bg-[#5D5D5D60] flex items-center gap-2 font-bold' ><Crop width={15} /> <span className='hidden md:block' > {form.watch("aspectRatio") || "Aspect Ratio"}  </span> </PopoverTrigger>
                                                <PopoverContent className='translate-x-2/5 w-max' >
                                                    <FormField
                                                        control={form.control}
                                                        name="aspectRatio"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <div className="flex items-center">
                                                                    <FormLabel>Aspect Ratio</FormLabel>
                                                                    {/* <InfoTooltip content="Select the dimensions of your generated thumbnail." /> */}
                                                                </div>
                                                                <div className="flex gap-6 mt-2">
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

                                            <div className=' border' ></div>


                                            {/* Model Version popup */}
                                           { showBetaFeatures && <> <Popover>
                                                <PopoverTrigger className='data-[state=open]:bg-[#5D5D5D70] data-[state=open]: rounded-4xl hover:bg-[#5D5D5D] px-6 py-2 h-fit hover:cursor-pointer bg-[#5D5D5D60] flex items-center gap-2 font-bold' ><span className='hidden md:block' > {form.watch("modelVersion") || "Aspect Ratio"}  </span> </PopoverTrigger>
                                                <PopoverContent className='translate-x-2/5 w-max' >
                                                    <FormField
                                                        control={form.control}
                                                        name="modelVersion"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <div className="flex items-center">
                                                                    <FormLabel>Version</FormLabel>
                                                                    {/* <InfoTooltip content="Select the dimensions of your generated thumbnail." /> */}
                                                                </div>
                                                                <div className="flex gap-6 mt-2">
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
                                             <div className=' border' ></div>
                                             </>
                                            }



                                           


                                            {/* Custom instructions popup */}
                                            <Popover>
                                                <PopoverTrigger className='data-[state=open]:bg-[#5D5D5D] data-[state=open]: rounded-4xl hover:bg-[#5D5D5D] px-6 py-2 hover:cursor-pointer' > <Ellipsis className='fill-amber-950 stroke-gray-200' /></PopoverTrigger>
                                                <PopoverContent className='translate-x-2/5 w-max' >
                                                    <FormField
                                                        control={form.control}
                                                        name="customInstructions"
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <div className="items-center">
                                                                    <FormLabel>Custom Instruction</FormLabel>
                                                                    {/* <InfoTooltip content="Provide any extra details or specific requirements." /> */}
                                                                </div>
                                                                <FormControl>
                                                                    <Textarea
                                                                        className="bg-zinc-800 border-zinc-700 min-h-[75px] mt-2 resize-none focus:border-zinc-700 focus:ring-0 focus:outline-none"
                                                                        placeholder="Background must be green."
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
                                        <button
                                            disabled={!session?.user.credits || session?.user.credits! < IMAGE_GENERATION_COST || isLoading}
                                            className={`py-3 rounded-4xl px-7 mt-5 text-white text-lg transition delay-50 duration-200 ${!session?.user.credits || session?.user.credits! < IMAGE_GENERATION_COST || isLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'
                                                } bg-gradient-to-br from-[#2463eb] via-[#2463eb] to-[#9F37FF] hover:from-[#0444ce] hover:via-[#2463eb] hover:to-[#2463eb] hover:cursor-pointer`}
                                            type="submit"
                                        >
                                            <span className='flex justify-center items-center gap-3'>Generate <span className='text-sm flex gap-1 items-center'><Sparkles width={14} /> {IMAGE_GENERATION_COST}</span></span>
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </Form>
                    </div>

                    {isLoading &&
                        <div className='my-10 flex items-center w-1/2 max-w-[600px] m-auto flex-col h-full relative' >
                            <GeneratingImageAnimation loading={isLoading} aspectRatio={formData?.aspectRatio} progress={progress} />
                        </div>}

                    {(!isLoading && generatedCompressedImage.length > 1) && (
                        <div className='my-10 flex items-center w-1/2 max-w-[600px] m-auto flex-col h-full relative' >
                            <div className={`${generatedImageData?.aspectRatio == '1:1' ? 'aspect-square w-auto h-[40vh]' : generatedImageData?.aspectRatio == '9:16' ? 'aspect-[9/16] h-[70vh]' : 'aspect-[16/9] w-full'} relative rounded-2xl shadow-xl`}>

                                <ImagePopupGeneratedImage
                                    thumbnailSrc={generatedCompressedImage}
                                    fullImageSrc={generatedOriginalImage}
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
                                <div className='flex py-1 px-4 text-sm justify-between w-full'>
                                    {/* <span className='p-1 px-3 rounded-xl hover:bg-gray-600 hover:cursor-pointer text-white'>Down</span> */}
                                    <span></span>
                                    <div className='flex gap-6'>

                                        <button className='flex gap-6 z-10' onClick={() => handleDownload(generatedOriginalImage)} >
                                            <span className=' p-2 rounded-xl hover:bg-zinc-400/50 hover:cursor-pointer' ><ArrowDownToLine width={16} height={16} /></span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>


                    )}
                    {/* 
                    <Button onClick={generatePrompt}>
                        Generate Prompt
                    </Button> */}

                    {/* <Button onClick={()=>handleclick()}>
                        Generate gpt
                        </Button> */}

                    {/* <Image height={720} width={1080} alt='' src={testImage!} ></Image> */}
                    <div className='flex mt-20 mr-2'  >
                        <ExploreImages />

                    </div>

                </div>
            </div>
        </Sidebar>
    )
}

export default page