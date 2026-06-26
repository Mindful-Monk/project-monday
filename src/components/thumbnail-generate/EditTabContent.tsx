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
import { useSession } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { useToast } from '@/context/ToastContext'
import { Textarea } from '@/components/ui/textarea'
import { AspectRatioFieldSection } from '@/components/thumbnail-generate/OtherFieldSections'
import { GeneratedImageDisplay } from '@/components/thumbnail-generate/GeneratedImageDisplay'
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
import { InsufficientCreditsMessage } from '@/components/InsufficientCreditsMessage'
import { SubscriptionExpiredMessage } from '@/components/SubscriptionExpiredMessage'
import { GenerationErrorDisplay } from '@/components/thumbnail-generate/GenerationErrorDisplay'
import { useEditJob } from '@/hooks/useEditJob'
import { FreeUserWelcomeMessage } from '@/components/FreeUserWelcomeMessage'
import { imageUrlToBase64 } from '@/lib/imageUtils'

const formSchema = z.object({
  textPrompt: z.string().min(3, "Prompt is required").max(1300, "Prompt is too long"),
  images: z
    .array(z.string())
    .min(1, "At least one image is required")
    .max(7, "You can upload up to 7 images"),
  aspectRatio: z.string(),
})

interface EditTabContentProps {
  onUpgradeRequired?: () => void;
}

export const EditTabContent: React.FC<EditTabContentProps> = ({ onUpgradeRequired }) => {
  const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
  const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
  const [generatedImageData, setGeneratedImageData] = useState<z.infer<typeof formSchema>>()
  const [isDragOver, setIsDragOver] = useState(false)
  const [isEditDragOver, setIsEditDragOver] = useState(false)
  const [IMAGE_GENERATION_COST] = useState("1")
  const [images, setImages] = useState<string[]>([])
  const { data: session, status } = useSession()
  const [showCreditMessage, setShowCreditMessage] = useState(false)
  const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false)
  const [showWelcomeModal, setShowWelcomeModal] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const contextInputRef = useRef<HTMLInputElement>(null)

  const searchParams = useSearchParams()
  const toast = useToast()

  // Shared edit hook — handles API call, polling, progress, errors
  const { isLoading, progress, errorInfo, resetError, submitEdit } = useEditJob({
    onSuccess: (imageUrl, _promptText) => {
      setGeneratedOriginalImage(imageUrl)
      setGeneratedCompressedImage(imageUrl)
      toast.showSuccess("Image edited successfully!")
    },
  })

  useEffect(() => {
    const imgUrl = searchParams.get("img")
    if (imgUrl) {
      imageUrlToBase64(imgUrl).then((base64) => {
        if (base64) setImages([base64])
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
    form.setValue("images", images, { shouldValidate: images.length > 0 })
  }, [images, form])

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
    // Convert to base64 immediately so the data is always available on retry
    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result as string
      if (base64) setImages((prev) => [...prev, base64])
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

  // Helper: convert blob URL to base64 for API submission
  const blobUrlToBase64 = async (url: string): Promise<string> => {
    if (!url.startsWith('blob:')) return url // already base64
    const response = await fetch(url)
    const blob = await response.blob()
    return new Promise<string>((resolve) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result as string)
      reader.readAsDataURL(blob)
    })
  }

  async function onSubmit(data: z.infer<typeof formSchema>) {
    if (status !== "authenticated") return

    if (session?.user.subscriptionStatus === 'expired') {
      setShowSubscriptionMessage(true)
      return
    }
    const totalCredits = (session?.user.credits || 0) + (session?.user.subscriptionCredits || 0)
    if (totalCredits < parseInt(IMAGE_GENERATION_COST)) {
      const userPlan = session?.user.subscriptionPlan || 'Free'
      if (userPlan === 'Free') {
        if (onUpgradeRequired) {
          onUpgradeRequired()
        } else {
          setShowWelcomeModal(true)
        }
      } else {
        setShowCreditMessage(true)
      }
      return
    }
    setShowCreditMessage(false)
    // Clear previous results
    setGeneratedOriginalImage("")
    setGeneratedCompressedImage("")
    setGeneratedImageData(data)

    // Images are already base64 — submit directly
    await submitEdit(data.textPrompt, data.images, undefined, data.aspectRatio)
  }

  const mainImage = images[0]
  const contextImages = images.slice(1)

  return (
    <div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className='bg-transparent space-y-6 p-4 md:p-6'>
            {/* Main Image Upload / Preview */}
            <div
              className={`relative w-full rounded-2xl transition-all duration-300 group
              ${!mainImage
                  ? 'p-1.5 border-2 border-dashed bg-black/30 hover:bg-black/50'
                  : 'p-1.5 bg-black/20 border border-white/[0.06]'}
              ${isDragOver
                  ? 'border-[#FF2D87]/60 bg-[#FF2D87]/5'
                  : !mainImage ? 'border-white/[0.08] hover:border-white/20' : ''}
            `}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {/* Full-area drag overlay — visible whenever dragging, even over the image */}
              <AnimatePresence>
                {isDragOver && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="absolute inset-0 z-30 rounded-xl flex flex-col items-center justify-center bg-[#0d0d0d]/90 backdrop-blur-sm border-2 border-dashed border-[#FF2D87]/50"
                  >
                    <motion.div
                      initial={{ scale: 0.8, y: 6 }}
                      animate={{ scale: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      className="flex flex-col items-center gap-3"
                    >
                      <div className="p-4 rounded-2xl bg-[#FF2D87]/15 border border-[#FF2D87]/30">
                        <UploadCloud className="w-8 h-8 text-[#FF2D87]" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-semibold text-white">Drop to upload</p>
                        <p className="text-xs text-white/40 mt-0.5">JPG, PNG, WEBP up to 10MB</p>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
 
              {!mainImage ? (
                <motion.div
                  className="flex flex-col items-center justify-center py-14 cursor-pointer select-none"
                  onClick={() => fileInputRef.current?.click()}
                  whileHover={{ scale: 1.005 }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.div
                    animate={isDragOver ? { scale: 1.15, rotate: -3 } : { scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className={`mb-4 p-4 rounded-2xl border transition-colors duration-300
                    ${isDragOver
                        ? 'bg-[#FF2D87]/10 border-[#FF2D87]/30'
                        : 'bg-zinc-800/50 border-white/5 group-hover:bg-zinc-800 group-hover:border-white/10'}`}
                  >
                    <UploadCloud className={`w-7 h-7 transition-colors duration-300 ${isDragOver ? 'text-[#FF2D87]' : 'text-slate-400 group-hover:text-slate-300'}`} />
                  </motion.div>
                  <h3 className="text-sm font-semibold text-white mb-1">Upload your thumbnail to edit</h3>
                  <p className="text-slate-500 text-xs">
                    Drag & drop or{' '}
                    <span >browse files</span>
                  </p>
                  <p className="text-slate-600 text-[10px] mt-1.5">JPG, PNG, WEBP · Max 10MB</p>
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
                </motion.div>
              ) : (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
                  <Image src={mainImage} alt="Main preview" fill sizes="(max-width: 896px) 100vw, 896px" className="object-contain" />
                  <div className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-black/70 border border-white/10 backdrop-blur-md text-[10px] font-bold text-white/70">Main</div>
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
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="relative"
                onDragOver={handleEditDragOver}
                onDragLeave={handleEditDragLeave}
                onDrop={handleEditDrop}
              >
                <div className="relative bg-[#121214]/60 backdrop-blur-md border border-white/[0.08] rounded-2xl flex flex-col overflow-hidden shadow-xl">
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
                              <Image src={img} alt="Context" fill sizes="40px" className="object-cover" />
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
                      className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl font-bold text-xs transition-all ${isLoading || !form.watch("textPrompt")
                        ? 'bg-[#FF4D9E] text-white cursor-not-allowed'
                        : 'bg-[#FF2D87] text-white hover:bg-[#FF4D9E] shadow-lg shadow-[#FF2D87]/20'
                        }`}
                    >
                      {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Edit'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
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

      {/* Error Display */}
      {!isLoading && errorInfo && (
        <AnimatePresence>
          <GenerationErrorDisplay
            message={errorInfo.message}
            isRetrying={false}
            variant={errorInfo.variant || 'error'}
            onRetry={errorInfo.canRetry ? () => {
              resetError()
              form.handleSubmit(onSubmit)()
            } : undefined}
            onDismiss={() => resetError()}
          />
        </AnimatePresence>
      )}

      <SubscriptionExpiredMessage isOpen={showSubscriptionMessage} onClose={() => setShowSubscriptionMessage(false)} />
      <InsufficientCreditsMessage isOpen={showCreditMessage} onClose={() => setShowCreditMessage(false)} />
      <FreeUserWelcomeMessage isOpen={showWelcomeModal} onClose={() => setShowWelcomeModal(false)} />

      <GeneratedImageDisplay
        isLoading={isLoading}
        generatedCompressedImage={generatedCompressedImage}
        generatedOriginalImage={generatedOriginalImage}
        generatedImageData={generatedImageData as any}
      />
    </div>
  )
}
