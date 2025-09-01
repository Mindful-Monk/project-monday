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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import Image from 'next/image'
import { ArrowDownToLine, Sparkles, UploadIcon, X, Zap, ImageIcon, Wand2, Star, Crown, Crop, Settings2, PlusIcon } from 'lucide-react'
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

const Page = () => {
  const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
  const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<z.infer<typeof formSchema>>()
  const [generatedImageData, setGeneratedImageData] = useState<z.infer<typeof formSchema>>()
  const [progress, setProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false)
  const [IMAGE_GENERATION_COST, setIMAGE_GENERATION_COST] = useState(0)
  const [images, setImages] = useState<string[]>([]);


  const [uploadErrors, setUploadErrors] = useState<UploadError[]>([]);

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
  
  
  const { data: session, status, update } = useSession()
  const currentPlan = session?.user.subscriptionType
  const userAuthenticated = status
  const credits = session?.user.credits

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

    // setUploadErrors([]);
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

    } catch (error: any) {
      console.error(error)
      // setUploadErrors(["Failed to process images. Please try again."]);
      const status = error.response.status;
      const data = error.response.data;

      if (status === 403) {
        // Daily limit
        setUploadErrors([{ title: "Daily Limit Reached", message: data.error }]);
        setIMAGE_GENERATION_COST(1)
        // } else if (status === 400) {
        // Validation / image too large
        // setUploadErrors([{ code: "VALIDATION_ERROR", message: data.error }]);
        // } else if (status === 401) {
        // Unauthorized
        // setUploadErrors([{ code: "UNAUTHORIZED", message: data.error }]);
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
                <BreadcrumbSeparator className="text-gray-400 dark:text-gray-600" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-gray-900 dark:text-white font-semibold">Image Edit</BreadcrumbPage>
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
            {/* Low Credits Warning */}
            {/* {credits! < 2 && (
              <div className='mb-6 sm:mb-8'>
                <div className='relative max-w-2xl mx-auto'>
                  <div className='absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-2xl sm:rounded-3xl blur-xl'></div>
                  <div className='relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-3xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-center shadow-2xl'>
                    <div className='flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4'>
                      <div className='p-2 sm:p-3 bg-gradient-to-r from-yellow-400/20 to-orange-500/20 rounded-xl sm:rounded-2xl'>
                        <Zap className='w-4 h-4 sm:w-6 sm:h-6 text-yellow-500' />
                      </div>
                      <span className='text-lg sm:text-xl font-bold text-gray-900 dark:text-white'>Buy Credits</span>
                    </div>
                    <p className='text-gray-600 text-sm sm:text-lg dark:text-gray-300 mb-4 sm:mb-6'>
                      You need credits to get started with AI Image Editing
                    </p>
                    <Link href='/pricing' className='inline-flex items-center gap-2 sm:gap-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all duration-300 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold hover:scale-105 shadow-lg hover:shadow-xl text-sm sm:text-base'>
                      <Sparkles className='w-4 h-4 sm:w-5 sm:h-5' />
                      View Plans
                    </Link>
                  </div>
                </div>
              </div>
            )} */}

            {/* Main Title */}
            <div className="text-center my-8 sm:my-12">
              <h1 className='  text-2xl sm:text-3xl mt-3 sm:mt-5 font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent mb-3 sm:mb-4'>
                Image Edit
                <span className="relative text-lg m-4 font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 dark:from-blue-300 dark:via-purple-300 dark:to-indigo-300 bg-clip-text text-transparent tracking-wide">
                  Beta
                </span>
              </h1>
              <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto px-4">
                Edit your image with just your words
              </p>
            </div>

            {/* Main form container */}
            <div className='top-6 z-40 max-w-4xl mx-auto mb-8 sm:mb-12'>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
                  <div className='relative group'>
                    <div className='relative bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-2xl'>

                      <div className='grid grid-cols-1 gap-6'>

                        {/* Main Image Upload - Left Side */}
                        <FormField
                          control={form.control}
                          name="images"
                          render={({ field }) => (
                            <FormItem>
                              {/* <FormLabel className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-300 mb-3 sm:mb-4 block">
                                Main Image
                              </FormLabel> */}
                              <FormControl>
                                <div
                                  className={`relative border-2 border-dashed rounded-xl sm:rounded-2xl p-4 sm:p-6 transition-all duration-500 ${images.length > 0
                                    ? 'border-blue-400 bg-blue-500/10 shadow-lg sm:shadow-2xl shadow-blue-500/20'
                                    : isDragOver
                                      ? 'border-blue-400 bg-blue-500/10 shadow-lg sm:shadow-2xl shadow-blue-500/20 scale-[1.01] sm:scale-[1.02]'
                                      : 'border-gray-400/50 dark:border-gray-500/50 bg-gray-200/20 dark:bg-gray-800/20 hover:border-gray-500 dark:hover:border-gray-400 hover:bg-gray-200/30 dark:hover:bg-gray-800/30'
                                    }`}
                                  onDragOver={handleDragOver}
                                  onDragLeave={handleDragLeave}
                                  onDrop={handleDrop}
                                >
                                  {images.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-48 sm:h-72 text-center">
                                      <div className={`mb-4 sm:mb-8 p-3 sm:p-6 rounded-2xl sm:rounded-3xl transition-all duration-500 ${isDragOver
                                        ? 'bg-blue-500/20 scale-110'
                                        : 'bg-gray-300/30 dark:bg-gray-700/30 group-hover:bg-gray-300/50 dark:group-hover:bg-gray-700/50'
                                        }`}>
                                        <UploadIcon className={`w-8 h-8 sm:w-16 sm:h-16 transition-all duration-500 ${isDragOver
                                          ? 'text-blue-400 animate-bounce'
                                          : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'
                                          }`} />
                                      </div>
                                      <p className="text-sm sm:text-lg text-gray-700 dark:text-gray-300 mb-3 sm:mb-6 font-medium px-2">
                                        Drag & drop your main image or choose file
                                      </p>
                                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-500 mb-4 sm:mb-6 px-2">
                                        Supports JPG, PNG, WebP up to 10MB
                                      </p>
                                      <label htmlFor="main-image-upload" className="cursor-pointer group/btn">
                                        <div className="bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-8 py-2 sm:py-4 rounded-lg sm:rounded-xl font-semibold transition-all duration-300 hover:scale-105 shadow-xl text-sm sm:text-lg">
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
                                    <div className="relative w-full h-48 sm:h-72 flex items-center justify-center rounded-lg sm:rounded-xl overflow-hidden">
                                      <Image
                                        src={images[0]}
                                        alt="Main image preview"
                                        fill
                                        className="object-contain rounded-lg sm:rounded-xl"
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 60vw"
                                      />
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          removeImage(0);
                                        }}
                                        className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 sm:p-2 transition-all duration-300 hover:scale-110 shadow-xl z-10"
                                        aria-label="Remove main image"
                                      >
                                        <X size={16} className="sm:w-4 sm:h-4" />
                                      </button>
                                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/20 rounded-lg sm:rounded-xl"></div>
                                    </div>
                                  )}
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Right Side - Additional Images & Add More Button */}
                        <div className='flex flex-col justify-center items-center h-full'>

                          {/* Additional Images Grid - Only show if there are additional images */}
                          {images.length > 1 && (
                            <div className="w-full mb-6">
                              {/* <h3 className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-300 mb-3 text-center">
                                Additional Images ({images.length - 1}/6)
                              </h3> */}
                              <div className="grid grid-cols-3 gap-3 sm:gap-4  mx-auto">
                                {images.slice(1).map((img, idx) => (
                                  <div key={idx + 1} className="relative group">
                                    <div className="aspect-square rounded-lg sm:rounded-xl overflow-hidden border-2 border-gray-200 dark:border-gray-700 group-hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-lg">
                                      <Image
                                        src={img}
                                        alt={`Additional image ${idx + 1}`}
                                        width={120}
                                        height={120}
                                        className="object-cover w-full h-full"
                                        sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, (max-width: 1024px) 20vw, 16vw"
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => removeImage(idx + 1)}
                                      className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 sm:p-1.5 shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
                                      aria-label={`Remove additional image ${idx + 1}`}
                                    >
                                      <X size={12} className="sm:w-4 sm:h-4" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Add More Button - Always centered, only show if main image exists and limit not reached */}
                          {images.length > 0 && images.length < 7 && (
                            <div className="flex justify-center">
                              <Popover>
                                <PopoverTrigger asChild>
                                  <button
                                    type="button"
                                    className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50 shadow-lg'
                                    aria-label="Add more images"
                                  >
                                    <div className='flex items-center gap-2 sm:gap-3 font-semibold text-gray-700 dark:text-gray-300 text-sm sm:text-base'>
                                      <PlusIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                                      <span>Add More Images</span>
                                    </div>
                                  </button>
                                </PopoverTrigger>
                                <PopoverContent className='w-[280px] sm:w-[300px] p-4 sm:p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-xl sm:rounded-2xl shadow-2xl'>
                                  <FormLabel className="text-gray-700 dark:text-gray-300 font-medium block mb-3">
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
                                    className="mb-2"
                                    aria-label="Upload additional images"
                                  />
                                  <p className="text-xs sm:text-sm text-gray-500">
                                    {images.length}/7 images uploaded
                                  </p>
                                </PopoverContent>
                              </Popover>
                            </div>
                          )}

                          {/* Placeholder text when no main image is uploaded */}
                          {/* {images.length === 0 && (
                            <div className="text-center text-gray-500 dark:text-gray-400">
                              <p className="text-sm sm:text-base">Upload main image first</p>
                              <p className="text-xs sm:text-sm mt-1">to add additional images</p>
                            </div>
                          )} */}

                        </div>

                      </div>

                      {/* Text Prompt Field */}
                      <FormField
                        control={form.control}
                        name="textPrompt"
                        render={({ field }) => (
                          <FormItem className="my-6 sm:my-8">
                            {/* <FormLabel className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-300 block mb-3">
                              Editing Instructions
                            </FormLabel> */}
                            <FormControl>
                              <Textarea
                                placeholder="Describe how you want to edit your image..."
                                {...field}
                                className="
                                !text-lg
                                                                                p-7
                                min-h-[80px] sm:min-h-[100px] sm:text-lg  dark:bg-gray-800 border-gray-300 dark:border-gray-600 rounded-xl sm:p-4  focus:ring-blue-500 focus:border-blue-500 resize-none"
                                rows={3}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Generate Button */}
                      <div className="mt-6 sm:mt-8">
                        <button
                          // disabled={!session?.user.credits || session?.user.credits! < 0 || isLoading || images.length === 0}
                          className={`w-full group relative overflow-hidden py-3 sm:py-5 px-4 sm:px-6 rounded-xl sm:rounded-2xl text-white font-bold text-sm sm:text-lg transition-all duration-300 ${session?.user.credits! < 0 || isLoading
                            ? 'opacity-50 cursor-not-allowed bg-gray-500 dark:bg-gray-700'
                            : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg sm:shadow-2xl hover:scale-[1.02] active:scale-95'
                            }`}
                          type="submit"
                          aria-label="Enhance images"
                        >
                          <div className='flex justify-center items-center gap-2 sm:gap-3'>
                            <Wand2 className="w-4 h-4 sm:w-6 sm:h-6" />
                            <span>{isLoading ? 'Processing...' : 'Edit Image'}</span>
                            {/* <div className='flex gap-1 items-center text-xs sm:text-sm opacity-90 bg-white/20 px-2 sm:px-3 py-1 rounded-lg backdrop-blur-sm'>
                              <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
                              {IMAGE_GENERATION_COST===0? "Free": <span>{IMAGE_GENERATION_COST}</span>}
                              
                            </div> */}
                          </div>
                          {!isLoading && (
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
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
            {uploadErrors.length > 0 && (
              <div className='mb-6 max-w-4xl mx-auto'>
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
            <div className='mt-12 sm:mt-24 mx-auto'>
              <ExploreImages />
            </div>
          </div>
        </div>
      </Sidebar>
    </div>
  )
}

export default Page