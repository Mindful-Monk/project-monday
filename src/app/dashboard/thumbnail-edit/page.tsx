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
import { Sparkles, UploadIcon, X, Plus, Zap, Loader2, UploadCloud, ArrowRight, CreditCard, ArrowDown, Sparkle } from 'lucide-react'
import axios from 'axios'
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
import { useSession } from 'next-auth/react'
import ExploreImages from '@/components/ExploreImages'
import Link from 'next/link'
import { Textarea } from '@/components/ui/textarea'
import { useSearchParams } from 'next/navigation'
import { useToast } from '@/context/ToastContext'
import Sidebar from '@/components/Sidebar'
import { GeneratedImageDisplay } from '@/components/thumbnail-generate/GeneratedImageDisplay'
import { AspectRatioFieldSection } from '@/components/thumbnail-generate/OtherFieldSections'
import { InsufficientCreditsMessage } from '@/components/InsufficientCreditsMessage'

const formSchema = z.object({
  textPrompt: z.string().min(3, "Prompt is required").max(1300, "Prompt is too long"),
  images: z
    .array(z.string())
    .min(1, "At least one image is required")
    .max(7, "You can upload up to 7 images"),
  aspectRatio: z.string(),
})

type UploadError = {
  title?: string;
  message: string;
};

const EditPageContent = () => {
  const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
  const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImageData, setGeneratedImageData] = useState<any>()
  const [progress, setProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false)
  const [isEditDragOver, setIsEditDragOver] = useState(false)
  const [IMAGE_GENERATION_COST, setIMAGE_GENERATION_COST] = useState("1")
  const [images, setImages] = useState<string[]>([]);
  const { data: session, status, update } = useSession()
  const [uploadErrors, setUploadErrors] = useState<UploadError[]>([]);
  const [showCreditMessage, setShowCreditMessage] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null);
  const contextInputRef = useRef<HTMLInputElement>(null);

  const searchParams = useSearchParams()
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
      aspectRatio: "16:9",
    },
  });

  useEffect(() => {
    if (images.length > 0) {
      form.setValue("images", images, { shouldValidate: true });
    } else {
      form.setValue("images", images, { shouldValidate: false });
    }
  }, [images, form]);

  // Check for ongoing job on mount
  useEffect(() => {
    const checkOngoingJob = async () => {
      const savedJob = localStorage.getItem('ongoingImageEditing');
      if (!savedJob || status !== "authenticated") return;

      try {
        const { jobId, timestamp, aspectRatio } = JSON.parse(savedJob);

        // Check if job is older than 3 minutes
        const jobAge = Date.now() - timestamp;
        if (jobAge > 3 * 60 * 1000) {
          localStorage.removeItem('ongoingImageEditing');
          return;
        }

        // Check job status
        const statusRes = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/imageStatus/${jobId}`
        );

        if (statusRes.data.status === "completed") {
          // Job completed while user was away
          if (statusRes.data.image) {
            setGeneratedImageData({ aspectRatio } as any);
            setGeneratedOriginalImage(statusRes.data.image.url);
            setGeneratedCompressedImage(statusRes.data.image.compressedUrl || statusRes.data.image.url);
            toast.showSuccess("Your image editing completed!");
          }
          localStorage.removeItem('ongoingImageEditing');
          await update();
        } else if (statusRes.data.status === "processing") {
          // Job still processing - resume polling
          setIsLoading(true);
          setProgress(47);
          setGeneratedImageData({ aspectRatio } as any);

          const progressInterval = setInterval(() => {
            setProgress((prev) => {
              const newProgress = prev + 1;
              if (newProgress >= 100) {
                clearInterval(progressInterval);
                return 100;
              }
              return newProgress;
            });
          }, 1000);

          const pollInterval = setInterval(async () => {
            try {
              const pollingRes = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/api/imageStatus/${jobId}`
              );

              if (pollingRes.data.status === "completed") {
                clearInterval(pollInterval);
                clearInterval(progressInterval);

                await update();

                if (pollingRes.data.image) {
                  setGeneratedOriginalImage(pollingRes.data.image.url);
                  setGeneratedCompressedImage(pollingRes.data.image.compressedUrl || pollingRes.data.image.url);
                  toast.showSuccess("Image edited successfully!");
                }

                setIsLoading(false);
                setProgress(100);
                localStorage.removeItem('ongoingImageEditing');
              } else if (pollingRes.data.status === "failed") {
                clearInterval(pollInterval);
                clearInterval(progressInterval);
                setIsLoading(false);
                localStorage.removeItem('ongoingImageEditing');
                toast.showError("Image editing failed");
              }
            } catch (pollError) {
              clearInterval(pollInterval);
              clearInterval(progressInterval);
              setIsLoading(false);
              localStorage.removeItem('ongoingImageEditing');
              console.error("Polling error:", pollError);
            }
          }, 2000);
        }
      } catch (error) {
        console.error("Error checking ongoing job:", error);
        localStorage.removeItem('ongoingImageEditing');
      }
    };

    checkOngoingJob();
  }, [status]);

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

    if (images.length >= 7) {
      toast.showError("Maximum 7 images allowed");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setImages((prev) => [...prev, result]);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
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
      handleImageUpload(file);
    });
  };

  const handleEditDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsEditDragOver(true);
  };

  const handleEditDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsEditDragOver(false);
  };

  const handleEditDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsEditDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => {
      handleImageUpload(file);
    });
  };

  async function onSubmit(data: z.infer<typeof formSchema>) {

    if (!(status === "authenticated")) {
      return;
    }

    if (!session?.user.credits || session?.user.credits < (parseInt(IMAGE_GENERATION_COST) || 1)) {
      setShowCreditMessage(true)
      return
    }

    setShowCreditMessage(false)
    setProgress(0)
    setIsLoading(true)
    setUploadErrors([]);

    // Start progress animation
    const intervalMs = 450;
    const interval = setInterval(() => {
      setProgress((prev) => {
        let newProgress = prev + 1;
        if (newProgress >= 100) {
          clearInterval(interval);
          return 100;
        }
        return newProgress;
      });
    }, intervalMs);

    try {
      // Call API which will trigger Inngest
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/editingImage`, { data })

      // If we get a jobId, start polling
      if (res.data.jobId) {
        const jobId = res.data.jobId;

        // Save job to localStorage for persistence
        localStorage.setItem('ongoingImageEditing', JSON.stringify({
          jobId,
          timestamp: Date.now(),
          aspectRatio: data.aspectRatio
        }));

        // Start polling for job status
        const pollInterval = setInterval(async () => {
          try {
            const statusRes = await axios.get(
              `${process.env.NEXT_PUBLIC_API_URL}/api/imageStatus/${jobId}`
            );

            if (statusRes.data.status === "completed") {
              clearInterval(pollInterval);
              clearInterval(interval);

              await update();

              if (statusRes.data.image) {
                setGeneratedImageData(data);
                setGeneratedOriginalImage(statusRes.data.image.url);
                setGeneratedCompressedImage(statusRes.data.image.compressedUrl || statusRes.data.image.url);
                toast.showSuccess("Image edited successfully!");
              } else {
                toast.showSuccess("Image edited successfully! Check your library.");
              }

              setIsLoading(false);
              setProgress(100);
              localStorage.removeItem('ongoingImageEditing');
            } else if (statusRes.data.status === "failed") {
              clearInterval(pollInterval);
              clearInterval(interval);
              setIsLoading(false);
              localStorage.removeItem('ongoingImageEditing');
              toast.showError("Image editing failed");
            }
          } catch (pollError) {
            clearInterval(pollInterval);
            clearInterval(interval);
            setIsLoading(false);
            localStorage.removeItem('ongoingImageEditing');
            console.error("Polling error:", pollError);
            toast.showError("Error checking job status");
          }
        }, 2000); // Poll every 2 seconds

        return; // Exit early for async flow
      }

      // Fallback: If no jobId returned (shouldn't happen with Inngest)
      throw new Error("No job ID returned from server");

    } catch (error: any) {
      clearInterval(interval);
      console.error(error)
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : 'Internal server error. Please try again.';
      toast.showError(message);
      setIsLoading(false);
    }
  }

  // Separate main image and context images
  const mainImage = images[0];
  const contextImages = images.slice(1);

  return (
    <div className='relative text-sm min-h-screen w-screen '>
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
                Edit Thumbnail
              </h2>
            </div>

            {/* Main Content Area */}
            <div className='max-w-3xl mx-auto'>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                  {/* 1. Main Image Display / Upload Area */}
                  <div className={`relative w-full max-w-3xl mx-auto rounded-[24px] backdrop-blur-xl shadow-2xl shadow-purple-900/20 p-1.5 transition-all duration-300 group
                      ${!mainImage
                      ? 'border-2 border-dashed border-white/10 bg-zinc-900/50 hover:bg-zinc-900/80 hover:border-purple-500/50'
                      : 'bg-gradient-to-b from-zinc-800/80 to-zinc-900/80 border border-white/10 backdrop-blur-xl shadow-2xl'}
                    `}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    {!mainImage ? (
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
                            const files = Array.from(e.target.files || []);
                            files.forEach(file => handleImageUpload(file));
                          }}
                        />
                      </div>
                    ) : (
                      // Filled State - Preview
                      <div className="relative w-full aspect-video rounded-[20px] overflow-hidden bg-black shadow-inner">
                        <Image
                          src={mainImage}
                          alt="Main preview"
                          fill
                          className="object-contain"
                        />
                        {/* Number Badge */}
                        <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/60 border border-white/10 backdrop-blur-md text-sm font-bold text-white z-10">
                          1
                        </div>

                        {/* Remove Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            removeImage(0);
                          }}
                          className="absolute top-4 right-4 bg-black/60 hover:bg-red-500/80 text-white p-2 rounded-full backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 border border-white/10 z-10"
                        >
                          <X size={18} />
                        </button>

                      </div>)}
                  </div>

                  {/* 2. Edit Input Bar (Only show if image uploaded) */}
                  <AnimatePresence>
                    {mainImage && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="relative z-30 flex flex-col items-center"
                      >
                        {/* Connector Line */}
                        <div className="h-8 w-0.5 bg-gradient-to-b from-zinc-500/30 to-zinc-900/10 mt-2" />
                        <div
                          className="relative group w-full"
                          onDragOver={handleEditDragOver}
                          onDragLeave={handleEditDragLeave}
                          onDrop={handleEditDrop}
                        >
                          {/* Glow */}
                          <div className={`absolute -inset-0.5 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-[24px] blur opacity-50 transition duration-500 ${isEditDragOver ? 'opacity-100 scale-[1.02]' : 'group-hover:opacity-100'}`} />

                          <div className="relative bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-[20px] shadow-2xl flex flex-col overflow-hidden">

                            {/* Drag Overlay */}
                            <AnimatePresence>
                              {isEditDragOver && (
                                <motion.div
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="absolute inset-0 z-50 bg-zinc-900/95 backdrop-blur-md flex flex-col items-center justify-center rounded-[18px] border-2 border-dashed border-purple-500/50"
                                >
                                  <div className="p-4 rounded-full bg-purple-500/20 mb-3 animate-bounce">
                                    <UploadCloud className="w-8 h-8 text-purple-400" />
                                  </div>
                                  <p className="text-white font-bold text-lg">Drop images here</p>
                                  <p className="text-gray-400 text-sm">to add to context</p>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {/* Context Images Preview */}

                            {/* Context Images Preview */}
                            <AnimatePresence>
                              {contextImages.length > 0 && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0, marginBottom: 0 }}
                                  animate={{ height: 'auto', opacity: 1, marginBottom: 8 }}
                                  exit={{ height: 0, opacity: 0, marginBottom: 0 }}
                                  className="px-2 pt-2"
                                >
                                  <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                                    {contextImages.map((img, idx) => (
                                      <div key={idx} className="relative w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden border border-white/10 group/img">
                                        <Image src={img} alt="Context" fill className="object-cover" />
                                        <div className="absolute top-0.5 left-0.5 px-1.5 py-0.5 rounded-full bg-black/60 text-[10px] font-bold text-white backdrop-blur-sm z-10">
                                          {idx + 2}
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => removeImage(idx + 1)}
                                          className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity z-20"
                                        >
                                          <X className="w-4 h-4 text-white" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            <FormField
                              control={form.control}
                              name="textPrompt"
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Textarea
                                      {...field}
                                      placeholder="Make changes... (e.g. 'Add a neon glow', 'Make it cinematic')"
                                      className="
                                          w-full min-h-[100px] max-h-[120px] resize-none 
                                                        bg-transparent border-none focus-visible:ring-0 
                                                        text-sm md:text-base text-white placeholder:text-gray-500 
                                                        py-3 px-4 pb-12
                                        "
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                          e.preventDefault();
                                          form.handleSubmit(onSubmit)();
                                        }
                                      }}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />

                            {/* Bottom Toolbar */}
                            <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center px-2">
                              <div className="flex items-center gap-2">
                                <input
                                  ref={contextInputRef}
                                  type="file"
                                  className="hidden"
                                  multiple
                                  accept="image/png, image/jpeg, image/webp"
                                  onChange={(e) => {
                                    const files = Array.from(e.target.files || []);
                                    files.forEach(file => handleImageUpload(file));
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={() => contextInputRef.current?.click()}
                                  className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                                  title="Add Reference Image"
                                >
                                  <Plus className="w-5 h-5" />
                                </button>
                                <AspectRatioFieldSection form={form as any} />
                              </div>

                              <button
                                type="submit"
                                disabled={isLoading || !form.watch("textPrompt")}
                                className={`
                                    flex items-center gap-2 px-5 py-2 rounded-xl font-bold text-sm transition-all
                                    ${isLoading || !form.watch("textPrompt")
                                    ? 'bg-zinc-800 text-gray-600 cursor-not-allowed'
                                    : 'bg-white text-black hover:scale-105 hover:shadow-lg shadow-purple-500/20'
                                  }
                                  `}
                              >
                                {isLoading ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  'Edit'
                                )}
                                <div className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${isLoading ? 'bg-black/5' : 'bg-black/10 text-black'}`}>
                                  <Sparkle className="w-3 h-3 fill-current" /> {IMAGE_GENERATION_COST}
                                </div>
                              </button>
                            </div>

                          </div>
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
                    aspectRatio={form.watch("aspectRatio") || "16:9"}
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
      <EditPageContent />
    </Suspense>
  );
};

export default Page;