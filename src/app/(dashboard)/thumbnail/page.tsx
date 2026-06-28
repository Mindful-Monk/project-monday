"use client"
import React, { useState, useEffect, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wand2, Pencil, ImagePlus, Sparkles, X, Loader2, Check, Palette } from 'lucide-react'

interface StyleDoc {
    _id: string
    name: string
    description: string
    allImages: string[]
    previewUrl: string
    isPublic: boolean
    tags: string[]
    category: string
}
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
import { StylesPromoVideo } from '@/components/thumbnail-generate/StylesPromoVideo'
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
import Image from 'next/image'
import ExploreImages from '@/components/ExploreImages'
import dynamic from 'next/dynamic'

const InlineUpgradeWall = dynamic(
    () => import('@/components/InlineUpgradeWall').then(mod => mod.InlineUpgradeWall),
    { ssr: false, loading: () => null }
)

const Page = () => {
    const [generatedOriginalImage, setGeneratedOriginalImage] = useState("")
    const [generatedCompressedImage, setGeneratedCompressedImage] = useState("")
    const [generatedImageData, setGeneratedImageData] = useState<FormData>()
    const [lastFormData, setLastFormData] = useState<FormData | null>(null)
    const [showCreditMessage, setShowCreditMessage] = useState(false)
    const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false)
    const [showWelcomeModal, setShowWelcomeModal] = useState(false)
    const [showInlineUpgrade, setShowInlineUpgrade] = useState(false)
    const [isMockLoading, setIsMockLoading] = useState(false)
    const [modelVersion, setModelVersion] = useState("V4")
    const [showV4Banner, setShowV4Banner] = useState(true)
    const [showStylesPromo, setShowStylesPromo] = useState(true)
    const [inputMode, setInputMode] = useState<InputMode>('videoTitle')
    const [linkLoading, setLinkLoading] = useState(false)
    const [activeTab, setActiveTab] = useState<'generate' | 'edit' | 'enhance'>('generate')
    const typewriterPlaceholder = useTypewriterPlaceholder()
    const { data: session, status, update } = useSession()
    const toast = useToast()

    // Showcase styles state
    const [showcaseStyles, setShowcaseStyles] = useState<StyleDoc[]>([])
    const [showcaseLoading, setShowcaseLoading] = useState(true)

    useEffect(() => {
        const loadShowcaseStyles = async () => {
            try {
                // Fetch both mine and community styles in parallel to show all styles
                const [mineRes, communityRes] = await Promise.all([
                    fetch('/api/styles?tab=mine&page=1'),
                    fetch('/api/styles?tab=community&page=1')
                ])

                const [mineJson, communityJson] = await Promise.all([
                    mineRes.json(),
                    communityRes.json()
                ])

                let combined: StyleDoc[] = []
                if (mineJson.success) {
                    combined = [...mineJson.data]
                }
                if (communityJson.success) {
                    combined = [...combined, ...communityJson.data]
                }

                // Deduplicate by style ID to prevent overlap
                const unique = Array.from(new Map(combined.map(item => [item._id, item])).values())
                setShowcaseStyles(unique)
            } catch (err) {
                console.error("Failed to load showcase styles", err)
            } finally {
                setShowcaseLoading(false)
            }
        }
        loadShowcaseStyles()
    }, [])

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

    const handleUpgradeRequired = React.useCallback(() => {
        setShowInlineUpgrade(true)
        setIsMockLoading(true)
        // Scroll to the Upgrade Wall smoothly
        setTimeout(() => {
            const wall = document.getElementById('upgrade-wall')
            if (wall) {
                wall.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }
        }, 100)

        // Transition from mock loading to locked wall after 3 seconds
        setTimeout(() => {
            setIsMockLoading(false)
        }, 3000)
    }, [])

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
        // Free users with insufficient credits get the Upgrade Wall shown inline below the generate box.
        // Paid users get the standard "buy credits" message.
        if (userPlan === 'Free' && totalCredits < parseInt(creditCost)) {
            handleUpgradeRequired()
            return
        }
        if (totalCredits < parseInt(creditCost)) {
            setShowCreditMessage(true)
            return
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
        <div className='relative text-sm w-screen bg-[#08080A] min-h-screen overflow-x-hidden'>
            {/* ── Dynamic Glowing Background ── */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
                {/* Subtle Grid Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-50" />

                {/* Glow Blob 1: Top-Right (Pink/Magenta) */}
                <motion.div
                    animate={{
                        x: [0, -30, 0],
                        y: [0, 40, 0],
                        scale: [1, 1.1, 1]
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -top-[15%] -right-[10%] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-[#FF2D87] to-[#FF8FBE] opacity-[0.08] blur-[80px] will-change-transform transform-gpu"
                />

                {/* Glow Blob 2: Mid-Left (Purple/Indigo) */}
                <motion.div
                    animate={{
                        x: [0, 40, 0],
                        y: [0, -30, 0],
                        scale: [1, 1.15, 1]
                    }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                    className="absolute top-[20%] -left-[10%] w-[550px] h-[550px] rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#6366F1] opacity-[0.06] blur-[80px] will-change-transform transform-gpu"
                />

                {/* Glow Blob 3: Bottom-Center (Magenta/Violet) */}
                <motion.div
                    animate={{
                        x: [0, -20, 20, 0],
                        y: [0, -20, 0],
                        scale: [1, 1.05, 1]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 5 }}
                    className="absolute -bottom-[10%] left-[20%] w-[800px] h-[600px] rounded-full bg-gradient-to-r from-[#FF2D87] via-[#8B5CF6] to-transparent opacity-[0.07] blur-[90px] will-change-transform transform-gpu"
                />

                {/* Noise Texture Overlay */}
                <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'0.5\'/%3E%3C/svg%3E")' }} />
            </div>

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

                        <div className="text-center mt-12 md:mt-20 mb-8 md:mb-12 flex flex-col items-center">

                            {/* Main Title */}
                            <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight mb-2.5 md:mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-400 px-2 leading-tight">
                                Ready to Create?
                            </h1>

                        </div>

                        {/* Form Container */}
                        <div className='max-w-4xl mx-auto'>
                            {/* ── Mode Tabs ── (outside all forms) */}
                            <div className="flex items-end ">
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
                                            relative -mb-[1px] z-10 flex items-center gap-1.5 md:gap-2 px-4 md:px-5 py-2.5 md:py-3
                                            rounded-t-2xl text-[12px] md:text-[13px] font-semibold border-t border-l border-r
                                            transition-all duration-200 cursor-pointer select-none
                                            ${activeTab === tab.id
                                                ? 'bg-[#121214]/80 text-white border-white/[0.08] backdrop-blur-xl shadow-[-4px_-4px_10px_rgba(0,0,0,0.2)]'
                                                : 'bg-black/40 text-white/70 border-white/[0.03] hover:text-white hover:bg-[#121214]/30'
                                            }
                                        `}
                                    >
                                        <span className={activeTab === tab.id ? 'text-white' : 'text-white/70'}>
                                            {tab.icon}
                                        </span>
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* Tab card body — all 3 tabs always mounted, rendering deferred via content-visibility */}
                            <div className="rounded-b-3xl rounded-tr-3xl border border-white/[0.08] bg-[#121214]/80 backdrop-blur-xl shadow-2xl shadow-black/80 overflow-hidden">

                                {/* Generate tab */}
                                <div
                                    style={activeTab === 'generate'
                                        ? { contentVisibility: 'visible' as const }
                                        : { contentVisibility: 'hidden' as const, height: 0, overflow: 'hidden' as const }
                                    }
                                >
                                    <Form {...form}>
                                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-0 bg-transparent">
                                            <div className='px-4 py-4 md:px-6 md:py-5'>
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
                                                <div className='flex flex-col md:flex-row md:justify-between md:items-center gap-3 border-white/[0.06] pt-4 mt-3'>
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
                                        <EditTabContent onUpgradeRequired={handleUpgradeRequired} />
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
                                        <EnhanceTabContent onUpgradeRequired={handleUpgradeRequired} />
                                    </Suspense>
                                </div>

                            </div>
                        </div>

                        {/* Redesigned Inline Upgrade Wall */}
                        <InlineUpgradeWall isVisible={showInlineUpgrade} isMockLoading={isMockLoading} />

                        {/* Styles Showcase Section — Generate tab only, shown only when idle */}
                        {status === 'authenticated' && activeTab === 'generate' && !isLoading && !generatedCompressedImage && (session?.user?.subscriptionPlan && session?.user?.subscriptionPlan !== 'Free') && !errorInfo && (
                            <div className="max-w-6xl mx-auto mt-60 mb-10 px-1">
                                <div className="text-center mb-10">
                                    <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-400 px-2 leading-tight">
                                        Choose Popular Styles
                                    </h3>
                                </div>

                                {showcaseLoading ? (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                                        {Array.from({ length: 3 }).map((_, i) => (
                                            <div key={i} className="space-y-2">
                                                <div className="aspect-video w-full rounded-2xl bg-white/[0.02] border border-white/[0.05] animate-pulse" />
                                                <div className="h-3 bg-white/[0.05] rounded-md w-2/3 mx-auto animate-pulse" />
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 justify-center">
                                        {showcaseStyles.map((style) => {
                                            const isSelected = form.watch('style') === style._id;
                                            return (
                                                <motion.button
                                                    key={style._id}
                                                    type="button"
                                                    whileHover={{ scale: 1.03, y: -2 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => {
                                                        if (isSelected) {
                                                            form.setValue('style', '')
                                                            form.setValue('styleName', undefined)
                                                            form.setValue('styleImages', undefined)
                                                            form.setValue('styleDescription', undefined)
                                                        } else {
                                                            form.setValue('style', style._id)
                                                            form.setValue('styleName', style.name)
                                                            form.setValue('styleImages', style.allImages.slice(0, 3))
                                                            form.setValue('styleDescription', style.description)
                                                        }
                                                    }}
                                                    className="flex flex-col items-center text-center group cursor-pointer focus:outline-none"
                                                >
                                                    <div className={`
                                                        relative aspect-video w-full rounded-2xl overflow-hidden border transition-all duration-300 shadow-md
                                                        ${isSelected
                                                            ? 'border-[#FF2D87] shadow-[0_0_15px_rgba(255,45,135,0.25)]'
                                                            : 'border-white/[0.06] hover:border-white/[0.15]'
                                                        }
                                                    `}>
                                                        <Image
                                                            src={style.previewUrl}
                                                            alt={style.name}
                                                            fill
                                                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 400px"
                                                            className="object-cover"
                                                        />

                                                        {isSelected && (
                                                            <div className="absolute inset-0 bg-[#FF2D87]/10 flex items-center justify-center backdrop-blur-[1px]">
                                                                <div className="w-7 h-7 rounded-full bg-[#FF2D87] flex items-center justify-center text-white shadow-lg shadow-[#FF2D87]/30">
                                                                    <Check className="w-4 h-4" strokeWidth={3} />
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <span className={`
                                                        text-sm font-semibold mt-2.5 transition-colors duration-200
                                                        ${isSelected ? 'text-[#FF2D87]' : 'text-white/60 group-hover:text-white/80'}
                                                    `}>
                                                        {style.name}
                                                    </span>
                                                </motion.button>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Explore Community Creations — Generate tab only, shown only to free users when idle */}
                        {status === 'authenticated' && !showInlineUpgrade && activeTab === 'generate' && !isLoading && !generatedCompressedImage && !errorInfo && (!session?.user?.subscriptionPlan || session?.user?.subscriptionPlan === 'Free') && (
                            <div className="max-w-9xl mx-auto md:mt-50 mt-30 mb-12 px-1">
                                <div className="text-center mb-8">

                                    <h3 className="md:text-3xl text-xl font-semibold text-white/90 tracking-tight">
                                        See what others are creating
                                    </h3>

                                </div>
                                <ExploreImages />
                            </div>
                        )}

                        {/* Suggestion Prompts — Generate tab only */}
                        {/* {activeTab === 'generate' && !isLoading && !generatedCompressedImage && (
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
                        )} */}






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
                    {/* <StylesPromoVideo
                        isVisible={activeTab === 'generate' && showStylesPromo && !isLoading}
                        onClose={() => setShowStylesPromo(false)}
                    /> */}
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