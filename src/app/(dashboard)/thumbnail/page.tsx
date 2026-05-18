"use client"
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wand2, Pencil, Sparkle as SparkleIcon, ImagePlus, Wand } from 'lucide-react'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import Image from 'next/image'
import { Sparkles, Zap, ArrowRight, Plus, Slash, CreditCard, Sparkle, X } from 'lucide-react'
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { useSession } from 'next-auth/react'
import ExploreImages from '@/components/ExploreImages'
import Link from 'next/link'
import { useToast } from '@/context/ToastContext'
import Sidebar from '@/components/Sidebar'
import { formSchema, FormData } from '@/lib/api/thumbnailGenerateApi'
import { useCreditCalculation } from '@/hooks/useCreditCalculation'
import { useJobPersistence } from '@/hooks/useJobPersistence'
import { useImageGeneration } from '@/hooks/useImageGeneration'
import { TextFieldSection } from '@/components/thumbnail-generate/TextFieldSection'
import { FaceFieldSection } from '@/components/thumbnail-generate/FaceFieldSection'
import { StyleFieldSection, AspectRatioFieldSection, ModelVersionFieldSection, CustomInstructionsFieldSection } from '@/components/thumbnail-generate/OtherFieldSections'
import { GenerateButton } from '@/components/thumbnail-generate/GenerateButton'
import { GeneratedImageDisplay } from '@/components/thumbnail-generate/GeneratedImageDisplay'
import { InsufficientCreditsMessage } from '@/components/InsufficientCreditsMessage'
import { SubscriptionExpiredMessage } from '@/components/SubscriptionExpiredMessage'
import { FreeUserWelcomeMessage } from '@/components/FreeUserWelcomeMessage'
import { useTypewriterPlaceholder } from '@/hooks/useTypewriterPlaceholder'
import HeaderDashboard from '@/components/HeaderDashboard'
import UpdatePopup2 from '@/components/UpdatePopup2'
import { EditTabContent } from '@/components/thumbnail-generate/EditTabContent'
import { EnhanceTabContent } from '@/components/thumbnail-generate/EnhanceTabContent'
import ParticleBackground from '@/components/ParticleBackground'

const Page = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [generatedImageData, setGeneratedImageData] = useState<FormData>()
    const [showCreditMessage, setShowCreditMessage] = useState(false)
    const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false)
    const [modelVersion, setModelVersion] = useState("V4")
    const [showV4Banner, setShowV4Banner] = useState(true)
    const [activeTab, setActiveTab] = useState<'generate' | 'edit' | 'enhance'>('generate')
    const typewriterPlaceholder = useTypewriterPlaceholder()
    const { data: session, status, update } = useSession()
    const toast = useToast()

    const form = useForm<FormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            videoTitle: "",
            includeText: "auto",
            textOnThumbnail: "",
            includePerson: "auto",
            style: "auto",
            aspectRatio: "16:9",
            customInstructions: "",
            modelVersion: "V4",
        },
    })

    // Use custom hooks
    const creditCost = useCreditCalculation({ form })
    const { saveJob, clearJob } = useJobPersistence({
        status,
        onJobResumed: (jobId, aspectRatio) => {
            if (aspectRatio) {
                setGeneratedImageData({ aspectRatio } as FormData);
            }
            resumeJobPolling(jobId, aspectRatio)
        },
        onJobCompleted: (imageUrl, compressedUrl) => {
            setGeneratedOriginalImage(imageUrl)
            setGeneratedCompressedImage(compressedUrl)
        },
        onJobFailed: () => {
            toast.showError("Image generation failed")
        },
        updateSession: update,
        showSuccessToast: toast.showSuccess,
    })

    const { isLoading, progress, submitGeneration, resumeJobPolling } = useImageGeneration({
        onSuccess: (formData, originalUrl, compressedUrl) => {
            setGeneratedImageData(formData)
            setGeneratedOriginalImage(originalUrl)
            setGeneratedCompressedImage(compressedUrl)
        },
        onError: (message) => {
            toast.showError(message)
        },
        updateSession: update,
        saveJob,
        clearJob,
        showSuccessToast: toast.showSuccess,
    })

    const onSubmit = async (data: FormData) => {
        if (status !== "authenticated") {
            return
        }

        if (session?.user.subscriptionStatus === 'expired') {
            setShowSubscriptionMessage(true)
            return
        }
        const totalCredits = (session?.user.credits || 0) + (session?.user.subscriptionCredits || 0);
        if (totalCredits < parseInt(creditCost)) {
            setShowCreditMessage(true)
            return
        }

        setShowCreditMessage(false)
        await submitGeneration(data)
    }

    return (
        <div className='relative text-sm w-screen bg-[#1414148e]  min-h-screen'>

            <Sidebar>
                <ParticleBackground />
                <UpdatePopup2 />
                {/* Background Ambience */}
                {/* <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-[#ff4d9d0c] blur-[120px] rounded-full pointer-events-none" /> */}

                <div className='relative mb-20 min-h-screen'>

                    {/* ── V4 Announcement Banner ── */}
                    {/* V4 Banner — hidden on small screens */}
                    {/* {showV4Banner && (
                        <div className="hidden md:flex absolute top-4 z-50 left-[50%] -translate-x-[50%] items-center w-fit mx-auto justify-center px-4 py-2.5 backdrop-blur-sm">
                            <div className="flex items-center gap-2.5 text-xs font-medium text-[#FF4D9E]">
                                <span className="bg-gradient-to-r from-[#FF4D9E] to-[#FF8FBE] bg-clip-text text-transparent font-semibold">V4 is now live</span>
                                <span className="text-white/30">—</span>
                                <span className="text-white/50">thinks before creating, web search, precision</span>
                                <span className="ml-1 px-1.5 py-0.5 rounded-md bg-[#FF8FBE] text-[9px] font-bold text-black uppercase tracking-widest border border-[#FF2D87]/25">New</span>
                            </div>
                            <button
                                onClick={() => setShowV4Banner(false)}
                                className="absolute -right-4 top-1/2 -translate-y-1/2 p-1 rounded-md text-white/30 hover:text-white/70 hover:bg-white/[0.06] transition-all duration-150"
                                aria-label="Dismiss banner"
                            >
                                <X size={13} strokeWidth={2.5} />
                            </button>
                        </div>
                    )} */}
                    {/* Header */}
                    <HeaderDashboard />

                    <div className='md:mx-6 mx-3 relative'>
                        {/* Main Title */}
                        {/* <div className="text-center my-12">
                            <h1 className='text-3xl mt-5 md:text-3xl font-bold bg-linear-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent mb-4'>
                                Generate Thumbnail
                            </h1>
                            <p className="md:text-lg text-sm text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                                Enter your video title, and let AI design your next viral thumbnail
                            </p>
                        </div> */}



                        <div className="text-center mt-16 md:mt-30 mb-10 md:mb-20">
                            <h2 className="text-xl sm:text-2xl md:text-4xl font-bold tracking-tighter mb-4 md:mb-6 text-white px-2">
                                What's your next video about?
                            </h2>
                        </div>

                        {/* Form Container */}
                        <div className='max-w-5xl mx-auto'>
                            {/* ── Mode Tabs ── (outside all forms) */}
                            <div className="flex items-end gap-0.5">
                                {([
                                    { id: 'generate', label: 'Generate', icon: <ImagePlus size={13} strokeWidth={2} /> },
                                    { id: 'edit', label: 'Edit', icon: <Pencil size={13} strokeWidth={2} /> },
                                    { id: 'enhance', label: 'Enhance', icon: <Wand2 size={13} strokeWidth={2} /> },
                                ] as const).map((tab) => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`
                                            relative -mb-px z-10 flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-2 md:py-2.5
                                            rounded-t-xl text-[12px] md:text-[13px] font-medium border
                                            transition-colors duration-200 cursor-pointer select-none
                                            ${activeTab === tab.id
                                                ? 'bg-[#1f1f1f] text-white border-transparent'
                                                : 'bg-[#141414] text-white/35 border-white/[0.06] hover:text-white/55 hover:bg-[#0d0d0d]'
                                            }
                                        `}
                                    >
                                        <span className={activeTab === tab.id ? 'text-white' : 'text-white/25'}>
                                            {tab.icon}
                                        </span>
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* ── Card Body — persistent bg so border never flashes during transition ── */}
                            <div className="bg-[#1f1f1f]  rounded-b-3xl rounded-tr-3xl overflow-hidden">
                                <AnimatePresence mode="wait">
                                    {activeTab === 'generate' && (
                                        <motion.div
                                            key="generate"
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -8 }}
                                            transition={{ duration: 0.2, ease: 'easeInOut' }}
                                        >
                                            <Form {...form}>
                                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-0">
                                                    <div className='px-3 py-3 md:px-5 md:py-4'>
                                                        {/* Video Title Input */}
                                                        <FormField
                                                            control={form.control}
                                                            name="videoTitle"
                                                            render={({ field }) => (
                                                                <FormItem className="mb-0">
                                                                    <FormControl>
                                                                        <div className="relative">
                                                                            <textarea
                                                                                rows={2}
                                                                                placeholder={typewriterPlaceholder || " "}
                                                                                {...field}
                                                                                className="
                                                                                w-full resize-none
                                                                                text-sm md:text-base text-white
                                                                                bg-transparent
                                                                                border-none outline-none ring-0 shadow-none
                                                                                focus:ring-0 focus:border-none focus:shadow-none focus:outline-none
                                                                                px-1 md:px-2 py-2 md:py-3
                                                                                placeholder:text-white/25
                                                                                leading-relaxed
                                                                            "
                                                                            />
                                                                        </div>
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />

                                                        {/* Options Bar */}
                                                        <div className='flex flex-col md:flex-row md:justify-between md:items-center gap-3'>
                                                            <div className='flex flex-wrap gap-1.5 md:gap-2'>
                                                                <TextFieldSection form={form} userPlan={session?.user.subscriptionPlan} />
                                                                <FaceFieldSection form={form} />
                                                                <StyleFieldSection form={form} userPlan={session?.user.subscriptionPlan} />
                                                                <AspectRatioFieldSection form={form} userPlan={session?.user.subscriptionPlan} />
                                                                <ModelVersionFieldSection
                                                                    form={form}
                                                                    onModelVersionChange={setModelVersion}
                                                                    userPlan={session?.user.subscriptionPlan}
                                                                />
                                                                <CustomInstructionsFieldSection form={form} userPlan={session?.user.subscriptionPlan} />
                                                            </div>
                                                            <div className="w-full md:w-auto">
                                                                <GenerateButton
                                                                    isLoading={isLoading}
                                                                    isDisabled={false}
                                                                    creditCost={creditCost}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </form>
                                            </Form>
                                        </motion.div>
                                    )}

                                    {activeTab === 'edit' && (
                                        <motion.div
                                            key="edit"
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -8 }}
                                            transition={{ duration: 0.2, ease: 'easeInOut' }}
                                        >
                                            <div className='px-3 py-3 md:px-5 md:py-5'>
                                                <EditTabContent />
                                            </div>
                                        </motion.div>
                                    )}

                                    {activeTab === 'enhance' && (
                                        <motion.div
                                            key="enhance"
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -8 }}
                                            transition={{ duration: 0.2, ease: 'easeInOut' }}
                                        >
                                            <div className='px-3 py-3 md:px-5 md:py-5'>
                                                <EnhanceTabContent />
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* Suggestion Prompts — Generate tab only */}
                        {activeTab === 'generate' && !isLoading && !generatedCompressedImage && (
                            <div className="max-w-5xl mx-auto mt-5 px-1">
                                <span className="text-xs text-gray-600 font-medium mb-2.5 block">Try one of these:</span>
                                <div className="flex flex-col gap-1.5">
                                    {[
                                        "I survived 30 days in the jungle",
                                        "7 money habits that changed my life",
                                        "The dark truth about Amazon",
                                        "Why nobody beats this Minecraft strategy",
                                    ].map((suggestion) => (
                                        <button
                                            key={suggestion}
                                            type="button"
                                            onClick={() => {
                                                form.setValue("videoTitle", suggestion)
                                            }}
                                            className="inline-flex w-fit items-center gap-2 px-3 py-2 rounded-lg bg-transparent hover:bg-white/[0.03] text-xs text-gray-500 hover:text-gray-300 transition-all duration-200 cursor-pointer text-left group"
                                        >
                                            <span className="text-gray-600 group-hover:text-gray-400 transition-colors">→</span>
                                            {suggestion}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Loading Animation — Generate tab only */}
                        {activeTab === 'generate' && isLoading && (
                            <div className='my-8 md:my-16 flex items-center justify-center px-2'>
                                <div className='w-full max-w-2xl'>
                                    <GeneratingImageAnimation
                                        loading={isLoading}
                                        aspectRatio={generatedImageData?.aspectRatio || form.watch("aspectRatio")}
                                        progress={progress}
                                        modelVersion={modelVersion}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Card 1 — Subscription expired */}
                        {activeTab === 'generate' && showSubscriptionMessage && (
                            <SubscriptionExpiredMessage />
                        )}

                        {/* Card 2 — Out of credits */}
                        {activeTab === 'generate' && showCreditMessage && (
                            <InsufficientCreditsMessage />
                        )}

                        {/* Card 3 — New user, no credits, no plan */}
                        {activeTab === 'generate'
                            && status === 'authenticated'
                            && !isLoading
                            && !generatedCompressedImage
                            && !showCreditMessage
                            && !showSubscriptionMessage
                            && (session?.user.credits || 0) === 0
                            && (session?.user.subscriptionCredits || 0) === 0 && (
                                <FreeUserWelcomeMessage />
                            )}

                        {/* Generated Image — Generate tab only */}
                        {activeTab === 'generate' && (
                            <GeneratedImageDisplay
                                isLoading={isLoading}
                                generatedCompressedImage={generatedCompressedImage}
                                generatedOriginalImage={generatedOriginalImage}
                                generatedImageData={generatedImageData}
                            />
                        )}


                    </div>
                </div>
            </Sidebar>
        </div>
    )
}

export default Page