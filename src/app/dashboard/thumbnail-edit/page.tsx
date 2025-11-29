
"use client"
import Sidebar from '@/components/Sidebar'
import React, { Suspense, useEffect, useState } from 'react'
import { motion, AnimatePresence } from "framer-motion"
import { boolean, z } from "zod"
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
import { ArrowDownToLine, Sparkles, UploadIcon, X, PlusIcon, Pencil, ArrowRight, Zap } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useSearchParams } from 'next/navigation'
import { useToast } from '@/context/ToastContext'

const formSchema = z.object({
  textPrompt: z.string().min(1, "Prompt is required"),
  images: z
    .array(z.string())
    .min(1, "At least one image is required")
    .max(7, "You can upload up to 7 images"),
})

type UploadError = {
  title?: string;
  message: string;
};

const EditPageContent = () => {
  const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
  const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<z.infer<typeof formSchema>>()
  const [generatedImageData, setGeneratedImageData] = useState<z.infer<typeof formSchema>>()
  const [progress, setProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false)
  const [IMAGE_GENERATION_COST, setIMAGE_GENERATION_COST] = useState("1")
  const [images, setImages] = useState<string[]>([]);
  const { data: session, status, update } = useSession()
  const [uploadErrors, setUploadErrors] = useState<UploadError[]>([]);
  const [showCreditMessage, setShowCreditMessage] = useState(false)

  const searchParams = useSearchParams()
  const userCredits = session?.user?.credits || 0
  const toast = useToast();

  useEffect(() => {
    const imgUrl = searchParams.get("img")
    if (imgUrl) {
      imageUrlToBase64(imgUrl).then((base64) => {
        setImages([base64])
      })
    }
  }, [searchParams])

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      textPrompt: "",
      images: [],
    },
  });

  useEffect(() => {
    if (images.length > 0) {
      form.setValue("images", images, { shouldValidate: true });
    } else {
      form.setValue("images", images, { shouldValidate: false });
    }
  }, [images, form]);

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
      setUploadErrors(prev => [...prev, {
        title: "Invalid Image Format",
        message: `${file?.name || 'File'} must be JPEG, PNG, or WebP format`
      }]);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadErrors(prev => [...prev, {
        title: "File too large",
        message: `${file.name} is too large.Maximum size is 10MB`
      }]);
      return;
    }

    if (images.length >= 7) {
      setUploadErrors(prev => [...prev, {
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
      setUploadErrors(prev => [...prev, {
        message: `Failed to read ${file.name} `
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
    setUploadErrors([]);

    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => {
      handleImageUpload(file);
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
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/editingImage`, { data })
      const uploadedImgUrl = res.data.res
      const { originalImageUrl, compressedImageUrl } = uploadedImgUrl

      const category = null
      const imageData = data
      const type = "thumbnail-edit"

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

  return (
    <div className='relative bg-white dark:bg-black min-h-screen'>
      <Sidebar>
        <div className='relative min-h-screen'>
          {/* Header */}
          <div className='flex mx-3 sm:mx-6 py-3 justify-between items-center relative z-10'>
            <Breadcrumb className='hidden md:block'>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                    Dashboard
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
                    Thumbnail
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-gray-400 dark:text-gray-600" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-gray-900 dark:text-white font-semibold">Edit</BreadcrumbPage>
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
                  src="/logo.webp"
                  alt="NeamX logo"
                  priority
                />
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              </div>
            </Link>

            <Link href='/pricing'>
              <button className='group relative overflow-hidden bg-gradient-to-br from-blue-700 to-blue-600 transition-all duration-300 text-white py-2 px-3 sm:py-3 sm:px-5 text-xs sm:text-sm rounded-xl sm:rounded-2xl flex items-center gap-2 sm:gap-3 shadow-lg hover:shadow-xl hover:scale-105'>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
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
                Edit Thumbnail
                {/* <span className="relative text-lg m-4 font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 dark:from-blue-300 dark:via-purple-300 dark:to-indigo-300 bg-clip-text text-transparent tracking-wide">
                  Beta
                </span> */}
              </h1>
              <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto px-4">
                Make changes to your thumbnail with just words
              </p>
            </div>

            {/* Main form container - Professional Redesign */}
            <div className='max-w-5xl mx-auto'>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  <div className='relative group'> <div className='relative grid grid-cols-1 md:grid-cols-2 md:gap-10 gap-5 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-3xl p-8 shadow-2xl'>
                    <div>
                      <FormField
                        control={form.control}
                        name="images"
                        render={({ field }) => (
                          <FormItem className="space-y-4 sm:space-y-6">
                            <FormControl>
                              <div
                                className={`relative border-2 border-dashed rounded-2xl sm:rounded-3xl lg:rounded-3xl p-3 px-5 transition-all duration-700 ${images.length > 0
                                  ? 'border-blue-400/60 bg-gradient-to-br from-blue-50/50 to-purple-50/30 dark:from-blue-900/20 dark:to-purple-900/10 shadow-xl shadow-blue-500/10 ring-1 ring-blue-400/30'
                                  : isDragOver
                                    ? 'border-blue-400/60 bg-gradient-to-br from-blue-50/50 to-purple-50/30 dark:from-blue-900/20 dark:to-purple-900/10 shadow-xl shadow-blue-500/10 scale-[1.01] ring-1 ring-blue-400/30'
                                    : 'border-gray-300/60 dark:border-gray-600/60 bg-gradient-to-br from-gray-50/30 to-gray-100/50 dark:from-gray-800/30 dark:to-gray-900/50 hover:border-gray-400/80 dark:hover:border-gray-500/80 hover:bg-gradient-to-br hover:from-gray-100/50 hover:to-gray-200/30 dark:hover:from-gray-700/40 dark:hover:to-gray-800/40'
                                  } `}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                              >
                                {images.length === 0 ? (
                                  <div className="flex flex-col items-center justify-center min-h-[250px] sm:min-h-[300px] lg:min-h-[350px] text-center">
                                    {/* Enhanced upload icon */}
                                    <div className={`mb-6 sm:mb-8 p-3 sm:p-4 lg:p-5 rounded-xl transition-all duration-700 ${isDragOver
                                      ? 'bg-blue-500/20 scale-110 shadow-lg shadow-blue-500/25'
                                      : 'bg-gray-200/60 dark:bg-gray-700/60 group-hover:bg-gray-200/80 dark:group-hover:bg-gray-700/80 group-hover:scale-105'
                                      } `}>
                                      <UploadIcon className={`w-3 h-3 sm:w-4 sm:h-4 lg:w-6 lg:h-6 transition-all duration-700 ${isDragOver
                                        ? 'text-blue-500 animate-bounce drop-shadow-lg'
                                        : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'
                                        } `} />
                                    </div>

                                    {/* Enhanced text content */}
                                    <div className="space-y-4 sm:space-y-5 mb-8 sm:mb-10">
                                      <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-gray-800 dark:text-gray-200">
                                        Drop your thumbnail here
                                      </h3>
                                      <p className="text-xs sm:text-sm lg:text-sm text-gray-600 dark:text-gray-300 max-w-md mx-auto leading-relaxed">
                                        Drag and drop your thumbnail or click to browse from your device
                                      </p>
                                      <div className="flex items-center justify-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                                        <span className="px-3 py-1 bg-gray-200/60 dark:bg-gray-700/60 rounded-full">JPG</span>
                                        <span className="px-3 py-1 bg-gray-200/60 dark:bg-gray-700/60 rounded-full">PNG</span>
                                        <span className="px-3 py-1 bg-gray-200/60 dark:bg-gray-700/60 rounded-full">WebP</span>
                                        <span className="px-3 py-1 bg-gray-200/60 dark:bg-gray-700/60 rounded-full">Max 10MB</span>
                                      </div>
                                    </div>

                                    {/* Enhanced upload button */}
                                    <label htmlFor="main-image-upload" className="cursor-pointer group/btn">
                                      <div className=" bg-blue-600  hover:bg-blue-700 text-white px-3 sm:px-5 lg:px-7 py-2 sm:py-2.5 lg:py-3 rounded-xl sm:rounded-2xl lg:rounded-3xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-xl shadow-lg text-xs sm:text-sm lg:text-base relative overflow-hidden">
                                        <span className="relative z-10">Choose Files</span>
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                                      </div>
                                      <input
                                        id="main-image-upload"
                                        type="file"
                                        accept="image/jpeg,image/jpg,image/png,image/webp"
                                        multiple
                                        className="hidden"
                                        onChange={(e) => {
                                          setUploadErrors([]);
                                          const files = Array.from(e.target.files || []);
                                          files.forEach(file => handleImageUpload(file));
                                        }}
                                        aria-label="Upload images"
                                      />
                                    </label>
                                  </div>
                                ) : (
                                  <div>
                                    {/* Main image display */}
                                    <div className="relative w-full aspect-16/10 overflow-hidden group/main-image">
                                      <Image
                                        src={images[0]}
                                        alt="Main image preview"
                                        fill
                                        className="object-contain transition-all duration-500 group-hover/main-image:scale-105"
                                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 90vw, 80vw"
                                        priority
                                      />
                                      {/* Image Number Badge */}
                                      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 bg-black/60 text-white px-3 py-1 rounded-full text-sm font-bold backdrop-blur-sm z-10">
                                        1
                                      </div>
                                      {/* Enhanced remove button */}
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          removeImage(0);
                                        }}
                                        className="absolute top-4 right-4 sm:top-6 sm:right-6 bg-red-500/90 hover:bg-red-600 text-white rounded-full p-2.5 sm:p-3 transition-all duration-300 hover:scale-110 shadow-xl backdrop-blur-sm opacity-0 group-hover/main-image:opacity-100 z-10"
                                        aria-label="Remove main image"
                                      >
                                        <X size={20} className="sm:w-6 sm:h-6" />
                                      </button>
                                      {/* Subtle overlay */}
                                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 via-transparent to-black/5 rounded-xl sm:rounded-2xl lg:rounded-3xl opacity-0 group-hover/main-image:opacity-100 transition-all duration-300"></div>
                                    </div>

                                    {/* Additional images grid */}
                                    {images.length > 1 && (
                                      <div className="space-y-4 sm:space-y-6">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 text-center">
                                          Additional Images ({images.length - 1}/6)
                                        </h4>
                                        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
                                          {images.slice(1).map((img, idx) => (
                                            <div key={idx + 1} className="relative group/thumb">
                                              <div className="aspect-auto rounded-sm  overflow-hidden border-2 border-gray-200/60 dark:border-gray-700/60 group-hover/thumb:border-blue-400/60 transition-all duration-300 shadow-sm hover:shadow-lg backdrop-blur-sm">
                                                <Image
                                                  src={img}
                                                  alt={`Additional image ${idx + 1} `}
                                                  width={120}
                                                  height={120}
                                                  className="object-cover w-full h-full transition-transform duration-300 group-hover/thumb:scale-110"
                                                  sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, (max-width: 1024px) 16vw, 12vw"
                                                />
                                                {/* Image Number Badge */}
                                                <div className="absolute top-2 left-2 bg-black/60 text-white px-2 py-0.5 rounded-full text-xs font-bold backdrop-blur-sm z-10">
                                                  {idx + 2}
                                                </div>
                                              </div>
                                              <button
                                                type="button"
                                                onClick={() => removeImage(idx + 1)}
                                                className="absolute -top-2 -right-2 sm:-top-3 sm:-right-3 bg-red-500/90 hover:bg-red-600 text-white rounded-full p-1.5 sm:p-2 shadow-lg opacity-0 group-hover/thumb:opacity-100 transition-all duration-300 hover:scale-110 backdrop-blur-sm z-10"
                                                aria-label={`Remove additional image ${idx + 1} `}
                                              >
                                                <X size={14} className="sm:w-4 sm:h-4" />
                                              </button>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {/* Add more images button */}
                                    {images.length < 7 && (
                                      <div className="flex justify-center mt-6">
                                        <Popover>
                                          <PopoverTrigger asChild>
                                            <button
                                              type="button"
                                              className='group/add relative overflow-hidden bg-gray-100/70 dark:bg-gray-800/70 hover:bg-gray-200/80 dark:hover:bg-gray-700/80 data-[state=open]:bg-gray-200/80 dark:data-[state=open]:bg-gray-700/80 p-2 lg:p-3 rounded-xl sm:rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl backdrop-blur-sm'
                                              aria-label="Add more images"
                                            >
                                              <div className='flex items-center gap-1 font-semibold text-gray-700 dark:text-gray-300 text-xs'>
                                                <PlusIcon className="w-4 h-4" />
                                                <span>Add More Images</span>
                                              </div>
                                            </button>
                                          </PopoverTrigger>
                                          <PopoverContent className='w-[320px] sm:w-[380px] p-6 sm:p-8 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-xl sm:rounded-2xl shadow-2xl'>
                                            <FormLabel className="text-gray-700 dark:text-gray-300 font-semibold block mb-4 text-lg">
                                              Add More Images
                                            </FormLabel>
                                            <Input
                                              type="file"
                                              accept="image/jpeg,image/jpg,image/png,image/webp"
                                              multiple
                                              disabled={images.length >= 7}
                                              onChange={(e) => {
                                                setUploadErrors([]);
                                                const files = Array.from(e.target.files || []);
                                                files.forEach(file => handleImageUpload(file));
                                              }}
                                              className="mb-4 text-base border-gray-300 dark:border-gray-600 rounded-lg"
                                              aria-label="Upload additional images"
                                            />
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                              {images.length}/7 images uploaded
                                            </p>
                                          </PopoverContent>
                                        </Popover>
                                      </div>
                                    )}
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
                            <FormMessage className="text-base text-red-500 dark:text-red-400" />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Enhanced Text Prompt Section */}
                    <div>
                      <div>
                        <FormField
                          control={form.control}
                          name="textPrompt"
                          render={({ field }) => (
                            <FormItem className="space-y-4 sm:space-y-6">
                              <FormLabel className="text-lg sm:text-xl lg:text-2xl font-bold text-center block bg-gradient-to-r from-purple-800 via-blue-800 to-indigo-800 dark:from-purple-200 dark:via-blue-200 dark:to-indigo-200 bg-clip-text text-transparent">
                                Editing Instructions
                              </FormLabel>

                              <FormControl>
                                <div className="relative w-full">
                                  {/* Background pattern */}
                                  <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-purple-50/30 via-blue-50/20 to-indigo-50/30 dark:from-purple-900/10 dark:via-blue-900/5 dark:to-indigo-900/10 pointer-events-none"></div>

                                  <Textarea
                                    placeholder="Describe how you want to edit your thumbnail... (e.g., 'Change the background to a sunset', 'Add a vintage filter', 'Remove the person in the background')"
                                    {...field}
                                    className="
                            relative z-10
                            min-h-[120px] sm:min-h-[150px] lg:min-h-[230px]
                            text-lg!
                            p-6 sm:p-8 lg:p-10
                            bg-white/60 dark:bg-gray-800/60 
                            backdrop-blur-sm
                            border-2 border-gray-300/60 dark:border-gray-600/60 
                            rounded-2xl sm:rounded-3xl
                            focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/60
                            transition-all duration-300
                            resize-none!
                            whitespace-pre-wrap! wrap-break-word!
                            placeholder:text-gray-400 dark:placeholder:text-gray-500
                            shadow-inner
                            hover:bg-white/70 dark:hover:bg-gray-800/70
                            focus:bg-white/80 dark:focus:bg-gray-800/80
                            max-w-full!

                          "
                                    rows={5}
                                  />

                                  {/* Character count indicator */}
                                  {/* <div className="absolute top-4 right-4 text-xs sm:text-sm text-gray-400 dark:text-gray-500 bg-white/60 dark:bg-gray-800/60 px-3 py-1 rounded-full backdrop-blur-sm">
                                      {field.value?.length || 0}/500
                                    </div> */}
                                </div>
                              </FormControl>
                              <FormMessage className="text-base text-red-500 dark:text-red-400" />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Generate Button */}
                      <div>
                        <button
                          className={`w-full group/submit mt-5 relative overflow-hidden py-2.5 sm:py-3 lg:py-4 px-8 sm:px-10 lg:px-12 rounded-2xl sm:rounded-3xl lg:rounded-2xl text-white font-bold text-base sm:text-lg transition-all duration-500 ${session?.user.credits! < 0 || isLoading
                            ? 'opacity-50 cursor-not-allowed bg-gray-500 dark:bg-gray-700'
                            : ' bg-blue-600  hover:bg-blue-700  shadow-xl hover:shadow-2xl hover:shadow-purple-500/25 hover:scale-[1.02] active:scale-[0.98]'
                            } `}
                          type="submit"
                          disabled={session?.user.credits! < 0 || isLoading || images.length === 0}
                          aria-label="Process images with AI editing"
                        >
                          {/* Background animation */}
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-white/10 to-purple-400/0 group-hover/submit:from-blue-400/20 group-hover/submit:via-white/20 group-hover/submit:to-purple-400/20 transition-all duration-500 rounded-2xl sm:rounded-3xl lg:rounded-4xl"></div>

                          <div className='relative z-10 flex justify-center items-center gap-4 '>
                            <Pencil className={`w-5 h-5 sm:w-6 sm:h-6 lg:w-5 lg:h-7 transition-all duration-500 group-hover/submit:rotate-12`} />
                            <span className="transition-all flex gap-4 duration-300">
                              {isLoading ? 'Editing...' : 'Edit'}
                              <span className='flex gap-1 items-center opacity-90 bg-white/20 text-sm rounded-lg px-2 py-1'>
                                <Sparkles className="w-4 h-4" />
                                {IMAGE_GENERATION_COST}
                              </span>
                            </span>
                          </div>

                          {/* Shimmer effect */}
                          {!isLoading && (
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12 -translate-x-full group-hover/submit:translate-x-full transition-transform duration-1000 rounded-2xl sm:rounded-3xl lg:rounded-4xl"></div>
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
                    <div className='shrink-0 w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md'>
                      <Zap className='w-6 h-6 text-white fill-white' />
                    </div>

                    {/* Content */}
                    <div className='flex-1'>
                      <div className='flex items-center gap-2 mb-2'>
                        <h4 className='text-gray-900 dark:text-white font-semibold text-lg'>
                          Add Credits to Edit Thumbnails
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

            {/* Generated Image Result */}
            {(!isLoading && generatedCompressedImage.length > 1) && (
              <motion.div
                className='mt-8 sm:mt-16 flex justify-center items-center w-full'
                initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                transition={{
                  duration: 0.8,
                  ease: [0.22, 1, 0.36, 1], // Custom easeOutQuint
                  delay: 0.2
                }}
              >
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

            {/* Explore Images Section */}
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
      <EditPageContent />
    </Suspense>
  );
};

export default Page;