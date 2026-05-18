"use client"
import React, { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from "framer-motion"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
} from "@/components/ui/form"
import Image from 'next/image'
import { X, Plus, Loader2, UploadCloud, Sparkle } from 'lucide-react'
import axios from 'axios'
import { useSession } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { useToast } from '@/context/ToastContext'
import { Textarea } from '@/components/ui/textarea'
import { AspectRatioFieldSection } from '@/components/thumbnail-generate/OtherFieldSections'
import { GeneratedImageDisplay } from '@/components/thumbnail-generate/GeneratedImageDisplay'
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
import { InsufficientCreditsMessage } from '@/components/InsufficientCreditsMessage'
import { SubscriptionExpiredMessage } from '@/components/SubscriptionExpiredMessage'

const formSchema = z.object({
  textPrompt: z.string().min(3, "Prompt is required").max(1300, "Prompt is too long"),
  images: z
    .array(z.string())
    .min(1, "At least one image is required")
    .max(7, "You can upload up to 7 images"),
  aspectRatio: z.string(),
})

export const EditTabContent = () => {
  const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
  const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [generatedImageData, setGeneratedImageData] = useState<any>()
  const [progress, setProgress] = useState(0)
  const [isDragOver, setIsDragOver] = useState(false)
  const [isEditDragOver, setIsEditDragOver] = useState(false)
  const [IMAGE_GENERATION_COST] = useState("1")
  const [images, setImages] = useState<string[]>([])
  const { data: session, status, update } = useSession()
  const [showCreditMessage, setShowCreditMessage] = useState(false)
  const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const contextInputRef = useRef<HTMLInputElement>(null)

  const searchParams = useSearchParams()
  const toast = useToast()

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
  })

  useEffect(() => {
    if (images.length > 0) {
      form.setValue("images", images, { shouldValidate: true })
    } else {
      form.setValue("images", images, { shouldValidate: false })
    }
  }, [images, form])

  // Check for ongoing job on mount
  useEffect(() => {
    const checkOngoingJob = async () => {
      const savedJob = localStorage.getItem('ongoingImageEditing')
      if (!savedJob || status !== "authenticated") return

      try {
        const { jobId, timestamp, aspectRatio } = JSON.parse(savedJob)
        const jobAge = Date.now() - timestamp
        if (jobAge > 3 * 60 * 1000) {
          localStorage.removeItem('ongoingImageEditing')
          return
        }

        const statusRes = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/imageStatus/${jobId}`
        )

        if (statusRes.data.status === "completed") {
          if (statusRes.data.image) {
            setGeneratedImageData({ aspectRatio } as any)
            setGeneratedOriginalImage(statusRes.data.image.url)
            setGeneratedCompressedImage(statusRes.data.image.compressedUrl || statusRes.data.image.url)
            toast.showSuccess("Your image editing completed!")
          }
          localStorage.removeItem('ongoingImageEditing')
          await update()
        } else if (statusRes.data.status === "processing") {
          setIsLoading(true)
          setProgress(47)
          setGeneratedImageData({ aspectRatio } as any)

          const progressInterval = setInterval(() => {
            setProgress((prev) => {
              const newProgress = prev + 1
              if (newProgress >= 100) { clearInterval(progressInterval); return 100 }
              return newProgress
            })
          }, 1000)

          const pollInterval = setInterval(async () => {
            try {
              const pollingRes = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/api/imageStatus/${jobId}`
              )
              if (pollingRes.data.status === "completed") {
                clearInterval(pollInterval)
                clearInterval(progressInterval)
                await update()
                if (pollingRes.data.image) {
                  setGeneratedOriginalImage(pollingRes.data.image.url)
                  setGeneratedCompressedImage(pollingRes.data.image.compressedUrl || pollingRes.data.image.url)
                  toast.showSuccess("Image edited successfully!")
                }
                setIsLoading(false)
                setProgress(100)
                localStorage.removeItem('ongoingImageEditing')
              } else if (pollingRes.data.status === "failed") {
                clearInterval(pollInterval)
                clearInterval(progressInterval)
                setIsLoading(false)
                localStorage.removeItem('ongoingImageEditing')
                toast.showError("Image editing failed")
              }
            } catch (pollError) {
              clearInterval(pollInterval)
              clearInterval(progressInterval)
              setIsLoading(false)
              localStorage.removeItem('ongoingImageEditing')
            }
          }, 2000)
        }
      } catch (error) {
        localStorage.removeItem('ongoingImageEditing')
      }
    }
    checkOngoingJob()
  }, [status])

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
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!file || !allowedTypes.includes(file.type.toLowerCase())) {
      toast.showError(`${file.name}: Only JPG, PNG, WEBP allowed`)
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.showError(`${file.name}: Too large (>10MB)`)
      return
    }
    if (images.length >= 7) {
      toast.showError("Maximum 7 images allowed")
      return
    }
    const reader = new FileReader()
    reader.onload = (event) => {
      const result = event.target?.result as string
      setImages((prev) => [...prev, result])
    }
    reader.readAsDataURL(file)
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(true) }
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(false) }
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsDragOver(false)
    Array.from(e.dataTransfer.files).forEach(file => handleImageUpload(file))
  }

  const handleEditDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsEditDragOver(true) }
  const handleEditDragLeave = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation()
    if (e.currentTarget.contains(e.relatedTarget as Node)) return
    setIsEditDragOver(false)
  }
  const handleEditDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsEditDragOver(false)
    Array.from(e.dataTransfer.files).forEach(file => handleImageUpload(file))
  }

  async function onSubmit(data: z.infer<typeof formSchema>) {
    if (status !== "authenticated") return

    if (session?.user.subscriptionStatus === 'expired') {
      setShowSubscriptionMessage(true)
      return
    }
    const totalCredits = (session?.user.credits || 0) + (session?.user.subscriptionCredits || 0)
    if (totalCredits < parseInt(IMAGE_GENERATION_COST)) {
      setShowCreditMessage(true)
      return
    }
    setShowCreditMessage(false)
    setProgress(0)
    setIsLoading(true)

    const interval = setInterval(() => {
      setProgress((prev) => {
        let newProgress = prev + 1
        if (newProgress >= 100) { clearInterval(interval); return 100 }
        return newProgress
      })
    }, 600)

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/editingImage`, { data })

      if (res.data.jobId) {
        const jobId = res.data.jobId
        localStorage.setItem('ongoingImageEditing', JSON.stringify({
          jobId, timestamp: Date.now(), aspectRatio: data.aspectRatio
        }))

        const pollInterval = setInterval(async () => {
          try {
            const statusRes = await axios.get(
              `${process.env.NEXT_PUBLIC_API_URL}/api/imageStatus/${jobId}`
            )
            if (statusRes.data.status === "completed") {
              clearInterval(pollInterval)
              clearInterval(interval)
              await update()
              if (statusRes.data.image) {
                setGeneratedImageData(data)
                setGeneratedOriginalImage(statusRes.data.image.url)
                setGeneratedCompressedImage(statusRes.data.image.compressedUrl || statusRes.data.image.url)
                toast.showSuccess("Image edited successfully!")
              }
              setIsLoading(false)
              setProgress(100)
              localStorage.removeItem('ongoingImageEditing')
            } else if (statusRes.data.status === "failed") {
              clearInterval(pollInterval)
              clearInterval(interval)
              setIsLoading(false)
              localStorage.removeItem('ongoingImageEditing')
              toast.showError("Image editing failed")
            }
          } catch (pollError) {
            clearInterval(pollInterval)
            clearInterval(interval)
            setIsLoading(false)
            localStorage.removeItem('ongoingImageEditing')
            toast.showError("Error checking job status")
          }
        }, 2000)
        return
      }
      throw new Error("No job ID returned from server")
    } catch (error: any) {
      clearInterval(interval)
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : 'Internal server error. Please try again.'
      toast.showError(message)
      setIsLoading(false)
    }
  }

  const mainImage = images[0]
  const contextImages = images.slice(1)

  return (
    <div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Main Image Upload / Preview */}
          <div className={`relative w-full rounded-2xl backdrop-blur-xl p-1.5 transition-all duration-300 group
              ${!mainImage
              ? 'border-2 border-dashed border-white/10 bg-zinc-900/50 hover:bg-zinc-900/80 hover:border-[#FF2D87]/30'
              : 'bg-zinc-900/80 border border-white/10'}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {!mainImage ? (
              <div className="flex flex-col items-center justify-center py-16 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <div className={`mb-4 p-4 rounded-full bg-zinc-800/50 border border-white/5 transition-transform duration-500 ${isDragOver ? 'scale-110 bg-[#FF2D87]/10 border-[#FF2D87]/30' : 'group-hover:scale-105'}`}>
                  <UploadCloud className={`w-8 h-8 ${isDragOver ? 'text-[#FF2D87]' : 'text-slate-400'}`} />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Upload Thumbnail</h3>
                <p className="text-slate-500 text-xs">Drag & drop or click to browse</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    files.forEach(file => handleImageUpload(file))
                  }}
                />
              </div>
            ) : (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
                <Image src={mainImage} alt="Main preview" fill className="object-contain" />
                <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/60 border border-white/10 backdrop-blur-md text-xs font-bold text-white">1</div>
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); removeImage(0) }}
                  className="absolute top-3 right-3 bg-black/60 hover:bg-red-500/80 text-white p-1.5 rounded-full backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 border border-white/10"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Edit Prompt Bar (appears after image upload) */}
          <AnimatePresence>
            {mainImage && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="relative"
                onDragOver={handleEditDragOver}
                onDragLeave={handleEditDragLeave}
                onDrop={handleEditDrop}
              >
                <div className="relative bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-2xl flex flex-col overflow-hidden">
                  {/* Drag Overlay */}
                  <AnimatePresence>
                    {isEditDragOver && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-50 bg-zinc-900/95 backdrop-blur-md flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#FF2D87]/40"
                      >
                        <div className="p-3 rounded-full bg-[#FF2D87]/20 mb-2 animate-bounce">
                          <UploadCloud className="w-6 h-6 text-[#FF2D87]" />
                        </div>
                        <p className="text-white font-bold text-sm">Drop images here</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Context Images */}
                  <AnimatePresence>
                    {contextImages.length > 0 && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-2 pt-2"
                      >
                        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                          {contextImages.map((img, idx) => (
                            <div key={idx} className="relative w-10 h-10 flex-shrink-0 rounded-lg overflow-hidden border border-white/10 group/img">
                              <Image src={img} alt="Context" fill className="object-cover" />
                              <div className="absolute top-0.5 left-0.5 px-1 py-0 rounded-full bg-black/60 text-[9px] font-bold text-white">{idx + 2}</div>
                              <button
                                type="button"
                                onClick={() => removeImage(idx + 1)}
                                className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity"
                              >
                                <X className="w-3 h-3 text-white" />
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
                            placeholder="Describe what to change… (e.g. 'Add a neon glow', 'Make it cinematic')"
                            className="w-full min-h-[80px] max-h-[100px] resize-none bg-transparent border-none focus-visible:ring-0 text-sm text-white placeholder:text-gray-500 py-3 px-4 pb-12"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault()
                                form.handleSubmit(onSubmit)()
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
                          const files = Array.from(e.target.files || [])
                          files.forEach(file => handleImageUpload(file))
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => contextInputRef.current?.click()}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                        title="Add Reference Image"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <AspectRatioFieldSection form={form as any} />
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || !form.watch("textPrompt")}
                      className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl font-bold text-xs transition-all ${
                        isLoading || !form.watch("textPrompt")
                          ? 'bg-zinc-800 text-gray-600 cursor-not-allowed'
                          : 'bg-[#FF2D87] text-white hover:bg-[#FF4D9E] shadow-lg shadow-[#FF2D87]/20'
                      }`}
                    >
                      {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Edit'}
                      <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-black/15">
                        <Sparkle className="w-2.5 h-2.5 fill-current" /> {IMAGE_GENERATION_COST}
                      </div>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </Form>

      {/* Loading */}
      {isLoading && (
        <div className='my-12 flex items-center justify-center'>
          <div className='w-full max-w-2xl'>
            <GeneratingImageAnimation loading={isLoading} aspectRatio={form.watch("aspectRatio") || "16:9"} progress={progress} />
          </div>
        </div>
      )}

      {showSubscriptionMessage && <SubscriptionExpiredMessage />}
      {showCreditMessage && <InsufficientCreditsMessage />}

      <GeneratedImageDisplay
        isLoading={isLoading}
        generatedCompressedImage={generatedCompressedImage}
        generatedOriginalImage={generatedOriginalImage}
        generatedImageData={generatedImageData}
      />
    </div>
  )
}
