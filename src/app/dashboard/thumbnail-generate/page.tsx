"use client"
import React, { useEffect, useState } from 'react'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import Image from 'next/image'
import { Sparkles, Zap, ArrowRight, Plus, Slash, CreditCard, Sparkle, AlertCircle } from 'lucide-react'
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
import HeaderDashboard from '@/components/HeaderDashboard'

const Page = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [generatedImageData, setGeneratedImageData] = useState<FormData>()
    const [showCreditMessage, setShowCreditMessage] = useState(false)
    const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false)
    const [modelVersion, setModelVersion] = useState("V3")
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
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

    const [isFree, setIsFree] = useState(false); // State to track free availability

    const checkIsFree = async () => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/fetchIsFree`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });
            const data = await response.json();
            if (data.success) {
                setIsFree(data.isFree);
            }
        } catch (error) {
            console.error("Failed to check free limit:", error);
        }
    };

    // Automatically switch to V1 if user has 0 credits
    useEffect(() => {
        if (status === "authenticated" && session?.user) {
            checkIsFree();
            const totalCredits = (session.user.credits || 0) + (session.user.subscriptionCredits || 0);
            if (totalCredits === 0) {
                form.setValue("modelVersion", "V1");
                setModelVersion("V1");
            }
        }
    }, [status, session, form]);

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
            setErrorMessage(message)
            // toast.showError(message) // Optional: disable toast if showing inline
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

        if (data.modelVersion != "V1") {
            const totalCredits = (session?.user.credits || 0) + (session?.user.subscriptionCredits || 0);
            if (totalCredits < parseInt(creditCost)) {
                setShowCreditMessage(true)
                return
            }
        }

        setShowCreditMessage(false)
        setErrorMessage(null)
        await submitGeneration(data)
    }

    return (
        <div className='relative text-sm min-h-screen w-screen '>

            <Sidebar>
                {/* Background Ambience */}
                {/* <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" /> */}

                <div className='relative mb-20 min-h-screen'>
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



                        <div className="text-center md:mt-12 mt-20 mb-20">
                            {/* Badge */}
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-#8B5CF6] text-sm font-bold text-blue-400 mb-8 backdrop-blur-sm shadow-[0_0_20px_-5px_rgba(59,130,246,0.3)]">
                                <Sparkles className="w-4 h-4" />
                                <span>New: NeamX V3 is Live Now</span>
                            </div>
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

                                                {/* Generate Button */}
                                                <GenerateButton
                                                    isLoading={isLoading}
                                                    isDisabled={false}
                                                    creditCost={creditCost}
                                                    isFree={isFree && modelVersion === "V1"}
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
                        {showSubscriptionMessage && (
                            <SubscriptionExpiredMessage />
                        )}

                        {showCreditMessage && (
                            <InsufficientCreditsMessage />
                        )}

                        {errorMessage && (<>
                            <div className="max-w-3xl mx-auto my-8 bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-3">
                                <AlertCircle className="w-5 h-5 text-red-400" />
                                <span className="text-red-200 font-medium">
                                    {errorMessage.includes("upgrade plan") ? (
                                        <>
                                            {errorMessage.split("upgrade plan")[0]}
                                            <Link href="/pricing" className="underline hover:text-red-100 transition-colors">
                                                upgrade plan
                                            </Link>
                                            {errorMessage.split("upgrade plan")[1]}
                                        </>
                                    ) : (
                                        errorMessage
                                    )}
                                </span>
                            </div>
                            <InsufficientCreditsMessage />
                        </>
                        )}

                        {isFree && modelVersion === "V1" && (
                            <div className="flex my-7 justify-center">
                                <p className="text-xs text-amber-500/80 font-medium bg-amber-500/5 px-2 py-1 rounded border border-amber-500/10 inline-block mt-1">
                                    Note: You are using free model V1, results will not be as expected, upgrade to V3 to get best results.
                                </p>
                            </div>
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