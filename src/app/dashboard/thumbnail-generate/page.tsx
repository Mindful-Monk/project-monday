"use client"
import React, { useState } from 'react'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import Image from 'next/image'
import { Sparkles, Zap, ArrowRight } from 'lucide-react'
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
        <div className='relative text-sm min-h-screen w-screen'>
            <Sidebar>
                <div className='relative min-h-screen'>
                    {/* Header */}
                    <div className='flex md:mx-6 mx-3 py-3 justify-between items-center backdrop-blur-sm'>
                        <div className="hidden md:flex items-center gap-4">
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
                            <h1 className="text-xl font-extrabold bg-linear-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
                                Neam
                            </h1>
                            <div className="relative">
                                <Image
                                    className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 transition-transform duration-200 group-hover:rotate-12"
                                    width={40}
                                    height={40}
                                    src="/logo.webp"
                                    alt="NeamX logo"
                                    priority
                                />
                                <div className="absolute inset-0 rounded-full bg-linear-to-r from-blue-400/20 to-purple-400/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                            </div>
                        </Link>

                        <Link href='/pricing'>
                            <button className='group relative overflow-hidden bg-linear-to-br from-blue-700 to-blue-600 transition-all duration-300 text-white md:py-3 md:px-5 py-2 px-3 text-xs md:text-sm md:rounded-2xl rounded-xl flex items-center gap-3 shadow-lg hover:shadow-xl hover:scale-105'>
                                <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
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
                        {/* Main Title */}
                        <div className="text-center my-12">
                            <h1 className='text-3xl mt-5 md:text-3xl font-bold bg-linear-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent mb-4'>
                                Generate Thumbnail
                            </h1>
                            <p className="md:text-lg text-sm text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                                Enter your video title, and let AI design your next viral thumbnail
                            </p>
                        </div>

                        {/* Form Container */}
                        <div className='max-w-5xl mx-auto'>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                    <div className='relative group'>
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
                                                    isDisabled={!session?.user.credits || session.user.credits < 0}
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
                            <div className='my-6 max-w-4xl mx-auto'>
                                <div className='bg-linear-to-br from-purple-50 via-blue-50 to-indigo-50 dark:from-purple-950/30 dark:via-blue-950/30 dark:to-indigo-950/30 border-2 border-purple-200 dark:border-purple-800 rounded-2xl p-6 shadow-lg relative overflow-hidden'>
                                    <div className='absolute top-0 right-0 w-32 h-32 bg-purple-200 dark:bg-purple-800 rounded-full blur-3xl opacity-20 -mr-16 -mt-16'></div>

                                    <div className='flex items-start gap-4 relative'>
                                        <div className='shrink-0 w-12 h-12 bg-linear-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md'>
                                            <Zap className='w-6 h-6 text-white fill-white' />
                                        </div>

                                        <div className='flex-1'>
                                            <div className='flex items-center gap-2 mb-2'>
                                                <h4 className='text-gray-900 dark:text-white font-semibold text-lg'>
                                                    Add Credits to Generate Thumbnails
                                                </h4>
                                            </div>

                                            <p className='text-gray-700 dark:text-gray-300 text-sm mb-4 leading-relaxed'>
                                                Your next viral thumbnail is just one click away. Add credits and start creating now.
                                            </p>

                                            <Link href='/pricing'>
                                                <button className='group bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-medium px-5 py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-xl flex items-center gap-2 text-sm'>
                                                    Get Credits
                                                    <ArrowRight className='w-4 h-4 group-hover:translate-x-1 transition-transform' />
                                                </button>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Generated Image */}
                        <GeneratedImageDisplay
                            isLoading={isLoading}
                            generatedCompressedImage={generatedCompressedImage}
                            generatedOriginalImage={generatedOriginalImage}
                            generatedImageData={generatedImageData}
                        />

                        {/* Explore Section */}
                        <div className='mt-64'>
                            <div className="text-center mb-12">
                                <h2 className="md:text-3xl text-base font-bold text-gray-600 dark:text-gray-400 mb-4">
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

export default Page