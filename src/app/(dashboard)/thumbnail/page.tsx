"use client"
import React, { useState, useEffect, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wand2, Pencil, ImagePlus, Sparkles, X, Loader2 } from 'lucide-react'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation'
import { useSession } from 'next-auth/react'
import { useToast } from '@/context/ToastContext'
import Sidebar from '@/components/Sidebar'
import { formSchema, FormData } from '@/lib/api/thumbnailGenerateApi'
import { useCreditCalculation } from '@/hooks/useCreditCalculation'
import { useImageGeneration } from '@/hooks/useImageGeneration'
import { TextFieldSection } from '@/components/thumbnail-generate/TextFieldSection'
import { FaceFieldSection } from '@/components/thumbnail-generate/FaceFieldSection'
import { ReferenceImageFieldSection } from '@/components/thumbnail-generate/ReferenceImageFieldSection'
import { StyleFieldSection, CustomInstructionsFieldSection, SettingsPanel } from '@/components/thumbnail-generate/OtherFieldSections'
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
import { GenerationErrorDisplay } from '@/components/thumbnail-generate/GenerationErrorDisplay'
import ParticleBackground from '@/components/ParticleBackground'
import { useSearchParams, useRouter } from 'next/navigation'
import { InputModeSelector, InputMode } from '@/components/thumbnail-generate/InputModeSelector'

const Page = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [generatedImageData, setGeneratedImageData] = useState<FormData>()
    const [lastFormData, setLastFormData] = useState<FormData | null>(null)
    const [showCreditMessage, setShowCreditMessage] = useState(false)
    const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false)
    const [showWelcomeModal, setShowWelcomeModal] = useState(false)
    const [modelVersion, setModelVersion] = useState("V4")
    const [showV4Banner, setShowV4Banner] = useState(true)
    const [showStylesPromo, setShowStylesPromo] = useState(true)
    const [inputMode, setInputMode] = useState<InputMode>('videoTitle')
    const [linkLoading, setLinkLoading] = useState(false)
    const [activeTab, setActiveTab] = useState<'generate' | 'edit' | 'enhance'>('generate')
    const typewriterPlaceholder = useTypewriterPlaceholder()
    const { data: session, status, update } = useSession()
    const toast = useToast()

    const form = useForm<FormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            videoTitle: "",
            inputMode: "videoTitle",
            includeText: "auto",
            textOnThumbnail: "",
            includePerson: "auto",
            style: "",
            aspectRatio: "16:9",
            customInstructions: "",
            modelVersion: "V4",
        },
    })

    // Pre-fill style from URL params (navigated from /styles "Use Style")
    const searchParams = useSearchParams()
    const router = useRouter()
    useEffect(() => {
        const styleId = searchParams.get('styleId')
        const styleName = searchParams.get('styleName')
        const styleImages = searchParams.get('styleImages')
        const styleDescription = searchParams.get('styleDescription')
        if (styleId) {
            form.setValue('style', styleId)
            if (styleName) form.setValue('styleName', styleName)
            if (styleImages) form.setValue('styleImages', styleImages.split(',').filter(Boolean))
            if (styleDescription) form.setValue('styleDescription', styleDescription)
            // Clean up URL without reloading
            const clean = new URL(window.location.href)
            clean.searchParams.delete('styleId')
            clean.searchParams.delete('styleName')
            clean.searchParams.delete('styleImages')
            clean.searchParams.delete('styleDescription')
            router.replace(clean.pathname + (clean.search || ''), { scroll: false })
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Set V4 Mini as default model if user has 0 credits, otherwise V4
    useEffect(() => {
        if (status === "authenticated") {
            const totalCredits = (session?.user?.credits || 0) + (session?.user?.subscriptionCredits || 0);
            if (totalCredits === 0) {
                setModelVersion("V4_mini");
                form.setValue("modelVersion", "V4_mini");
            } else {
                setModelVersion("V4");
                form.setValue("modelVersion", "V4");
            }
        }
    }, [status, session, form]);

    // Use custom hooks
    const creditCost = useCreditCalculation({ form })

    // When model version changes to V3, force inputMode back to videoTitle
    useEffect(() => {
        if (modelVersion === 'V3' && inputMode !== 'videoTitle') {
            setInputMode('videoTitle')
            form.setValue('inputMode', 'videoTitle')
        }
    }, [modelVersion])

    // Sync inputMode to form
    const handleInputModeChange = (mode: InputMode) => {
        setInputMode(mode)
        form.setValue('inputMode', mode)
        form.setValue('videoTitle', '') // Clear content when switching modes
    }

    const { isLoading, progress, errorInfo, resetError, submitGeneration } = useImageGeneration({
        onSuccess: (formData, originalUrl, compressedUrl) => {
            setGeneratedImageData(formData)
            setGeneratedOriginalImage(originalUrl)
            setGeneratedCompressedImage(compressedUrl)
        },
        onError: (message) => {
            toast.showError(message)
        },
        updateSession: update,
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

        // For videoLink mode, fetch YouTube title + thumbnail first
        if (data.inputMode === 'videoLink') {
            const url = data.videoTitle?.trim()
            if (!url) {
                toast.showError('Please paste a YouTube link')
                return
            }
            setLinkLoading(true)
            try {
                const res = await fetch('/api/fetchYoutubeTitle', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ url }),
                })
                const json = await res.json()
                if (!json.success) {
                    toast.showError(json.message || 'Failed to fetch video info')
                    setLinkLoading(false)
                    return
                }
                // Set fetched title as videoTitle
                data.videoTitle = json.title
                // Add YouTube thumbnail as a reference image with context
                const existingRefs = data.referenceImages || []
                data.referenceImages = [...existingRefs, json.thumbnailUrl]
                // Add custom instruction about the current thumbnail
                const existingInstructions = data.customInstructions || ''
                data.customInstructions = existingInstructions
                    ? `${existingInstructions}\nThe last reference image is the video's current YouTube thumbnail — create a better, more eye-catching alternative.`
                    : `The last reference image is the video's current YouTube thumbnail — create a better, more eye-catching alternative.`
            } catch {
                toast.showError('Failed to fetch video info')
                setLinkLoading(false)
                return
            }
            setLinkLoading(false)
        }

        const totalCredits = (session?.user.credits || 0) + (session?.user.subscriptionCredits || 0);
        const userPlan = session?.user.subscriptionPlan || 'Free';
        // Free plan users don't spend credits — they have a server-side weekly limit instead.
        // Only show the credit popup for non-Free plan users who are out of credits.
        if (userPlan !== 'Free' && totalCredits < parseInt(creditCost)) {
            setShowCreditMessage(true)
            return
        }
        // Free plan users with no credits and no subscription get the welcome/upgrade modal
        if (userPlan === 'Free' && totalCredits === 0 && (session?.user.subscriptionStatus !== 'active')) {
            // Let them through — server will enforce the weekly limit.
            // If they've exhausted their weekly free limit, the server returns an error.
        }

        setShowCreditMessage(false)
        setLastFormData(data)
        resetError()
        // Clear previous results before starting new generation
        setGeneratedOriginalImage("")
        setGeneratedCompressedImage("")
        await submitGeneration(data)
    }

    return (
        <div className='relative text-sm w-screen bg-[#0d0d0d]  min-h-screen'>

            <Sidebar>
                {/* <UpdatePopup2 /> */}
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

                    <HeaderDashboard />

                    <div className='md:mx-6 mx-3 relative'>

                        <div className="text-center mt-16 md:mt-30 mb-10 md:mb-20">
                            <h2 className="text-xl sm:text-2xl md:text-4xl font-bold tracking-tighter mb-4 md:mb-6 text-white px-2">
                                What's your next video about?
                            </h2>
                        </div>

                        {/* Form Container */}
                        <div className='max-w-4xl mx-auto'>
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

                            {/* Tab card body — all 3 tabs always mounted, rendering deferred via content-visibility */}
                            <div className="rounded-b-3xl rounded-tr-3xl overflow-hidden">

                                {/* Generate tab */}
                                <div
                                    style={activeTab === 'generate'
                                        ? { contentVisibility: 'visible' as const }
                                        : { contentVisibility: 'hidden' as const, height: 0, overflow: 'hidden' as const }
                                    }
                                >
                                    <Form {...form}>
                                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-0 bg-[#1f1f1f]">
                                            <div className='px-3 py-3 md:px-5 md:py-4'>
                                                {/* Main Input — changes based on inputMode */}
                                                <FormField
                                                    control={form.control}
                                                    name="videoTitle"
                                                    render={({ field }) => (
                                                        <FormItem className="mb-0">
                                                            <FormControl>
                                                                <div className="relative">
                                                                    {inputMode === 'videoLink' ? (
                                                                        <div className="flex items-center gap-2">
                                                                            <input
                                                                                type="url"
                                                                                placeholder="https://youtube.com/watch?v=..."
                                                                                {...field}
                                                                                className="
                                                                                    w-full
                                                                                    text-sm md:text-base text-white
                                                                                    bg-transparent
                                                                                    border-none outline-none ring-0 shadow-none
                                                                                    focus:ring-0 focus:border-none focus:shadow-none focus:outline-none
                                                                                    px-1 md:px-2 py-2 md:py-3
                                                                                    placeholder:text-white/25
                                                                                "
                                                                            />
                                                                            {linkLoading && <Loader2 className="w-4 h-4 text-white/40 animate-spin shrink-0 mr-2" />}
                                                                        </div>
                                                                    ) : (
                                                                        <textarea
                                                                            rows={inputMode === 'script' ? 5 : inputMode === 'prompt' ? 3 : 2}
                                                                            placeholder={
                                                                                inputMode === 'prompt'
                                                                                    ? 'Describe exactly what you want your thumbnail to look like...'
                                                                                    : inputMode === 'script'
                                                                                        ? 'Paste your video script here...'
                                                                                        : (typewriterPlaceholder || ' ')
                                                                            }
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
                                                                    )}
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
                                                        <ReferenceImageFieldSection form={form} />

                                                        <CustomInstructionsFieldSection form={form} userPlan={session?.user.subscriptionPlan} />
                                                        <SettingsPanel form={form} userPlan={session?.user.subscriptionPlan} onModelVersionChange={setModelVersion} />
                                                    </div>
                                                    <div className="flex items-center gap-2 w-full md:w-auto">
                                                        <InputModeSelector
                                                            value={inputMode}
                                                            onChange={handleInputModeChange}
                                                            disabled={modelVersion === 'V3'}
                                                        />
                                                        <GenerateButton
                                                            isLoading={isLoading || linkLoading}
                                                            isDisabled={false}
                                                            creditCost={creditCost}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </form>
                                    </Form>
                                </div>

                                {/* Edit tab */}
                                <div
                                    style={activeTab === 'edit'
                                        ? { contentVisibility: 'visible' as const }
                                        : { contentVisibility: 'hidden' as const, height: 0, overflow: 'hidden' as const }
                                    }
                                >
                                    <Suspense fallback={null}>
                                        <EditTabContent />
                                    </Suspense>
                                </div>

                                {/* Enhance tab */}
                                <div
                                    style={activeTab === 'enhance'
                                        ? { contentVisibility: 'visible' as const }
                                        : { contentVisibility: 'hidden' as const, height: 0, overflow: 'hidden' as const }
                                    }
                                >
                                    <Suspense fallback={null}>
                                        <EnhanceTabContent />
                                    </Suspense>
                                </div>

                            </div>
                        </div>

                        {/* Suggestion Prompts — Generate tab only */}
                        {activeTab === 'generate' && !isLoading && !generatedCompressedImage && (
                            <div className="max-w-4xl mx-auto mt-5 px-1">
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
                        <div style={activeTab !== 'generate' ? { contentVisibility: 'hidden' as const } : undefined}>
                            {isLoading && (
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
                        </div>

                        {/* Messages — Generate tab only, rendering deferred when on other tabs */}
                        <div style={activeTab !== 'generate' ? { contentVisibility: 'hidden' as const } : undefined}>
                            {!isLoading && errorInfo && (
                                <AnimatePresence>
                                    <GenerationErrorDisplay
                                        message={errorInfo.message}
                                        isRetrying={false}
                                        variant={errorInfo.variant || 'error'}
                                        onRetry={errorInfo.canRetry && lastFormData ? () => {
                                            resetError()
                                            onSubmit(lastFormData)
                                        } : undefined}
                                        onDismiss={resetError}
                                    />
                                </AnimatePresence>
                            )}
                            <SubscriptionExpiredMessage isOpen={showSubscriptionMessage} onClose={() => setShowSubscriptionMessage(false)} />
                            <InsufficientCreditsMessage isOpen={showCreditMessage} onClose={() => setShowCreditMessage(false)} />
                        </div>

                        {/* Generated Image — always mounted, rendering deferred on other tabs to preserve inline editor state */}
                        <div style={activeTab !== 'generate' ? { contentVisibility: 'hidden' as const } : undefined}>
                            <GeneratedImageDisplay
                                isLoading={isLoading}
                                generatedCompressedImage={generatedCompressedImage}
                                generatedOriginalImage={generatedOriginalImage}
                                generatedImageData={generatedImageData}
                            />
                        </div>


                    </div>

                    {/* Styles Promo Video — Generate tab only, hidden while loading */}
                    <AnimatePresence>
                        {activeTab === 'generate' && showStylesPromo && !isLoading && (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -15 }}
                                transition={{ duration: 0.35, ease: "easeOut" }}
                                className="relative max-w-2xl mx-auto flex flex-col items-center mt-20 mb-6 px-4"
                            >
                                {/* Abstract background glow */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[250px] bg-gradient-to-tr from-[#FF2D87]/10 via-[#FF8FBE]/5 to-indigo-500/10 blur-[80px] rounded-full pointer-events-none -z-10" />

                                {/* Badge */}
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#FF2D87]/10 to-[#FF8FBE]/10 border border-[#FF2D87]/20 text-[11px] font-semibold text-[#FF8FBE] uppercase tracking-wider mb-3 select-none">
                                    <Sparkles className="w-3.5 h-3.5 text-[#FF8FBE] animate-pulse" />
                                    <span>New Feature</span>
                                </div>

                                {/* Heading */}
                                <h2 className="text-2xl md:text-3xl font-extrabold text-white text-center tracking-tight leading-tight mb-2">
                                    Introducing Styles <span className="bg-gradient-to-r from-[#FF2D87] to-[#FF8FBE] bg-clip-text text-transparent">in NeamX</span>
                                </h2>

                                {/* Description */}
                                <p className="text-xs md:text-sm text-gray-400 text-center max-w-lg mb-6 leading-relaxed">
                                    Now create your own style or choose from the community to make thumbnails with consistent design.
                                </p>

                                {/* Video frame mockup */}
                                <div className="relative w-full rounded-2xl border border-white/[0.08] bg-[#111]/85 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden group hover:border-white/15 transition-all duration-300">
                                    {/* Mockup header (macOS Window style) */}
                                    <div className="flex items-center justify-between px-4 py-3 bg-[#0d0d0d]/80 border-b border-white/[0.06]">
                                        <div className="flex gap-1.5 items-center">
                                            <span className="w-2 h-2 rounded-full bg-red-500/40 border border-red-500/20" />
                                            <span className="w-2 h-2 rounded-full bg-yellow-500/40 border border-yellow-500/20" />
                                            <span className="w-2 h-2 rounded-full bg-green-500/40 border border-green-500/20" />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setShowStylesPromo(false)}
                                            className="text-white/40 hover:text-white hover:bg-white/10 p-1 rounded-md transition-colors cursor-pointer"
                                            title="Dismiss"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>

                                    {/* Video area */}
                                    <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                                        <iframe
                                            className="absolute inset-0 w-full h-full"
                                            src="https://www.youtube.com/embed/TFYMBG1ULgs?autoplay=1&mute=1&loop=1&controls=1&modestbranding=1&rel=0" title="Styles in NeamX"
                                            allow="autoplay; encrypted-media; fullscreen"
                                            // allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                <FreeUserWelcomeMessage isOpen={showWelcomeModal} onClose={() => setShowWelcomeModal(false)} />

            </Sidebar>
        </div>
    )
}

function ThumbnailPage() {
    return (
        <Suspense>
            <Page />
        </Suspense>
    )
}

export default ThumbnailPage