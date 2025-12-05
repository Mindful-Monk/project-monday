"use client"
import React, { useState } from 'react'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import Image from 'next/image'
import { Sparkles, Zap, ArrowRight, Plus, Slash, CreditCard, Sparkle } from 'lucide-react'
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

const Page = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [generatedImageData, setGeneratedImageData] = useState<FormData>()
    const [showCreditMessage, setShowCreditMessage] = useState(false)
    const [modelVersion, setModelVersion] = useState("V3")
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
            modelVersion: "V3",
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

        if (!session?.user.credits || session.user.credits < parseInt(creditCost)) {
            setShowCreditMessage(true)
            return
        }

        setShowCreditMessage(false)
        await submitGeneration(data)
    }

    return (
        <div className='relative text-sm min-h-screen w-screen '>

            <Sidebar>
                {/* Background Ambience */}
                {/* <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" /> */}

                <div className='relative mb-20 min-h-screen'>
                    {/* Header */}
                    <div className=' flex h-16 items-center justify-between px-4 md:px-8 '>

                        {/* LEFT: Breadcrumbs (Desktop) / Logo (Mobile) */}
                        <div className="flex items-center gap-4">


                            {/* Mobile Logo */}
                            <Link href="/" className="flex ml-12 items-center md:hidden group transition-transform duration-200 hover:scale-105" aria-label="NeamX">
                                <span className="font-bold text-xl tracking-tight text-white">
                                    Neam
                                </span>
                                <Image
                                    src="/logo.webp"
                                    alt="X"
                                    width={24}
                                    height={24}
                                    className="object-contain group-hover:rotate-12 transition-transform duration-300"
                                />
                            </Link>
                        </div>

                        {/* RIGHT: Credit Status Pill */}
                        <Link href='/pricing'>
                            <button className='group flex items-center gap-0 bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-purple-500/30 rounded-full p-1 pl-4 transition-all duration-300 shadow-lg shadow-black/50'>

                                {/* Balance Section */}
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

                                {/* Action Section */}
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
                        {/* Main Title */}
                        {/* <div className="text-center my-12">
                            <h1 className='text-3xl mt-5 md:text-3xl font-bold bg-linear-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent mb-4'>
                                Generate Thumbnail
                            </h1>
                            <p className="md:text-lg text-sm text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                                Enter your video title, and let AI design your next viral thumbnail
                            </p>
                        </div> */}

                        <div className="text-center md:mt-12 mt-20 mb-20">
                            <h2 className="text-4xl md:text-4xl font-bold tracking-tighter mb-6">
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500"></span> Ready to go viral?
                            </h2>
                        </div>

                        {/* Form Container */}
                        <div className='max-w-5xl mx-auto'>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                    <div className='relative group'>
                                        <div className='bg-zinc-900/70 backdrop-blur-xl border border-white/10 shadow-2xl shadow-purple-900/20  relative rounded-3xl p-8 '>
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
                                                                        text-lg!
                                                                        bg-transparent!
                                                                        border-none!
                                                                        ring-0!
                                                                        shadow-none!
                                                                        outline-none!
                                                                        focus:ring-0!
                                                                        focus:border-none!
                                                                        focus:shadow-none!
                                                                        p-7
                                                                    "
                                                                />
                                                            </div>
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            {/* Options Bar */}
                                            <div className='flex flex-wrap gap-3 justify-between items-center'>
                                                <div className='flex flex-wrap gap-2'>
                                                    <TextFieldSection form={form} />
                                                    <FaceFieldSection form={form} />
                                                    <StyleFieldSection form={form} />
                                                    <AspectRatioFieldSection form={form} />
                                                    <ModelVersionFieldSection
                                                        form={form}
                                                        onModelVersionChange={setModelVersion}
                                                    />
                                                    <CustomInstructionsFieldSection form={form} />
                                                </div>

                                                {/* Generate Button */}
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
                        </div>

                        {/* Loading Animation */}
                        {isLoading && (
                            <div className='my-16 flex items-center justify-center'>
                                <div className='w-full max-w-2xl'>
                                    <GeneratingImageAnimation
                                        loading={isLoading}
                                        aspectRatio={generatedImageData?.aspectRatio || form.watch("aspectRatio")}
                                        progress={progress}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Error Messages */}
                        {showCreditMessage && (
                            <InsufficientCreditsMessage />
                        )}

                        {/* Generated Image */}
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

export default Page