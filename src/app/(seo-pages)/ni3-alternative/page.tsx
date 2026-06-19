import type { Metadata } from "next";
import type { LucideIcon } from "lucide-react";
import FAQSchema from "@/components/FAQSchema";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Image from "next/image";
import {
    ArrowRight,
    Check,
    X,
    Sparkles,
    Clock,
    User,
    Palette,
    Zap,
    Shield,
    Globe,
    ChevronDown,
    AlertTriangle,
    BadgeCheck,
    Rocket,
    MousePointerClick,
    Layers,
    Search,
    PlayCircle,
} from "lucide-react";

export const metadata: Metadata = {
    title: "ni3 Shut Down? Best ni3 Alternative for AI Thumbnails (2026)",
    description:
        "ni3 (ni3.app) is no longer available. NeamX is the best ni3 alternative — AI thumbnail maker that generates viral YouTube thumbnails in 60 seconds. Try it today.",
    alternates: { canonical: "https://neamx.com/ni3-alternative" },
};

const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "ni3 Alternative — Best AI Thumbnail Maker After ni3 Shut Down",
    description:
        "ni3.app has shut down. Here are the best alternatives for AI thumbnail generation in 2026, including NeamX.",
    author: { "@type": "Organization", name: "NeamX" },
    publisher: {
        "@type": "Organization",
        name: "NeamX",
        logo: { "@type": "ImageObject", url: "https://neamx.com/logo.webp" },
    },
    datePublished: "2026-06-01",
    dateModified: "2026-06-01",
    url: "https://neamx.com/ni3-alternative",
};

const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
        {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://neamx.com",
        },
        {
            "@type": "ListItem",
            position: 2,
            name: "ni3 Alternative",
            item: "https://neamx.com/ni3-alternative",
        },
    ],
};

const features: {
    icon: LucideIcon;
    title: string;
    body: string;
}[] = [
        {
            icon: Sparkles,
            title: "Start Generating Today",
            body: "Sign up and start generating AI thumbnails right away. Affordable plans built for creators at every stage.",
        },
        {
            icon: Clock,
            title: "60-Second Generation",
            body: "Type your video title and get a viral-ready 1280×720 thumbnail in under 60 seconds.",
        },
        {
            icon: User,
            title: "AI Face Integration",
            body: "Upload one photo of yourself. Your face appears naturally in thumbnails with matching lighting.",
        },
        {
            icon: Palette,
            title: "Text-Based Editing",
            body: "Type what to change — like “add fire effects” or “make it cinematic” — and update instantly.",
        },
        {
            icon: Zap,
            title: "Niche-Trained AI",
            body: "Built for Gaming, Vlogs, Finance, Fitness, Tech, Education, Shorts, Reels, and more.",
        },
        {
            icon: Shield,
            title: "Commercial License",
            body: "Every thumbnail you generate is yours to use on YouTube, Instagram, TikTok, and anywhere else.",
        },
    ];

const comparisonRows: {
    feature: string;
    neamx: string | boolean;
    ni3: string | boolean;
}[] = [
        { feature: "Status", neamx: "Active & Growing", ni3: "Shut Down" },
        { feature: "Generation Speed", neamx: "60 seconds", ni3: "~2 minutes" },
        {
            feature: "Face Integration",
            neamx: "Automatic, 1 photo",
            ni3: "Manual upload each time",
        },
        { feature: "YouTube-Optimized AI", neamx: true, ni3: false },
        { feature: "Text-Based Editing", neamx: true, ni3: false },
        { feature: "Niche-Specific Styles", neamx: true, ni3: false },
        { feature: "Affordable Paid Plans", neamx: true, ni3: false },
        { feature: "Commercial License", neamx: true, ni3: "Unknown" },
    ];

const steps = [
    {
        step: "01",
        title: "Create Your Account",
        desc: "Sign up in seconds and pick a plan that fits your workflow. Get started with your first thumbnail immediately.",
    },
    {
        step: "02",
        title: "Upload Your Face",
        desc: "Add one selfie if you want consistent creator-style thumbnails with your face.",
    },
    {
        step: "03",
        title: "Type Your Video Idea",
        desc: "Enter your video title or concept and let NeamX generate a click-optimized thumbnail.",
    },
];

const faqData = [
    {
        question: "Is ni3 shut down?",
        answer:
            "Yes. ni3 (ni3.app) is no longer available as of 2026. The website has been taken down and the service is no longer accessible.",
    },
    {
        question: "What is the best ni3 alternative?",
        answer:
            "NeamX is the best ni3 alternative. It's an AI thumbnail maker that generates YouTube thumbnails from a video title in 60 seconds, with face integration and niche-specific styles.",
    },
    {
        question: "How much does NeamX cost?",
        answer:
            "NeamX offers paid plans designed to fit creators at every level. You can sign up and explore the platform right away — see pricing for the plan that matches your workflow.",
    },
    {
        question: "Can I use NeamX instead of ni3 for YouTube thumbnails?",
        answer:
            "Yes. NeamX is a direct replacement for ni3. It generates AI thumbnails from your video title, supports face integration, and works for all YouTube niches.",
    },
    {
        question: "What happened to ni3.app?",
        answer:
            "ni3.app has been shut down and is no longer accessible. Creators looking for a ni3 alternative can use NeamX to generate AI thumbnails quickly and at an affordable price.",
    },
    {
        question: "How is NeamX different from ni3?",
        answer:
            "NeamX generates thumbnails in 60 seconds from just a video title, includes face integration with a single uploaded photo, and is trained on viral thumbnails from top YouTube channels in every niche.",
    },
];

const thumbnailImages = [
    {
        src: "/showcaseImg/up/1.1.webp",
        alt: "AI-generated YouTube thumbnail created with NeamX as ni3 alternative",
    },
    {
        src: "/showcaseImg/up/3.2.webp",
        alt: "Viral YouTube thumbnail made by NeamX AI thumbnail maker",
    },
    {
        src: "/showcaseImg/up/4.1.webp",
        alt: "NeamX AI thumbnail output — best ni3 alternative for creators",
    },
    {
        src: "/showcaseImg/up/5.1.webp",
        alt: "AI-generated documentary YouTube thumbnail by NeamX",
    },
    {
        src: "/showcaseImg/up/7.1.webp",
        alt: "AI-generated sports YouTube thumbnail by NeamX",
    },
    {
        src: "/showcaseImg/up/9.1.webp",
        alt: "AI-generated education YouTube thumbnail by NeamX",
    },
];

const tools: {
    title: string;
    desc: string;
    href: string;
    icon: LucideIcon;
}[] = [
        {
            title: "AI Thumbnail Generator",
            desc: "Generate viral thumbnails from your video title in 60 seconds.",
            href: "/thumbnail",
            icon: Sparkles,
        },
        {
            title: "YouTube Keyword Generator",
            desc: "Find trending, low-competition keywords to rank your videos.",
            href: "/youtube-keyword-generator",
            icon: Search,
        },
        {
            title: "YouTube Title Generator",
            desc: "AI-powered titles optimized for clicks and search.",
            href: "/youtube-title-generator",
            icon: MousePointerClick,
        },
        {
            title: "Thumbnail CTR Predictor",
            desc: "Score your thumbnail before uploading and get AI feedback.",
            href: "/thumbnail-ctr-predictor",
            icon: Globe,
        },
    ];

function ComparisonValue({
    value,
    muted = false,
}: {
    value: string | boolean;
    muted?: boolean;
}) {
    if (typeof value === "boolean") {
        return value ? (
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10">
                <Check className="h-4 w-4 text-emerald-300" />
            </span>
        ) : (
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
                <X className="h-4 w-4 text-white/35" />
            </span>
        );
    }

    return (
        <span
            className={`text-sm font-semibold ${muted ? "text-white/45" : "text-white"
                }`}
        >
            {value}
        </span>
    );
}

export default function Ni3AlternativePage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
            />

            <div className="min-h-screen overflow-x-hidden bg-[#050507] text-white selection:bg-[#FF2D87]/30">
                <Header />

                {/* HERO */}
                <section className="relative overflow-hidden pt-28 md:pt-36">
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute left-1/2 top-0 h-[520px] w-[1100px] -translate-x-1/2 rounded-full bg-[#FF2D87]/10 blur-[140px]" />
                        <div className="absolute right-[-140px] top-[220px] h-[380px] w-[380px] rounded-full bg-fuchsia-500/10 blur-[100px]" />
                        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(5,5,7,0.9)_82%,#050507)]" />
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.055)_1px,transparent_1px)] [background-size:28px_28px] opacity-30" />
                    </div>

                    <div className="relative mx-auto max-w-7xl px-4 pb-16 md:pb-24">
                        <nav
                            aria-label="Breadcrumb"
                            className="mb-8 flex items-center gap-2 text-sm text-white/35"
                        >
                            <Link href="/" className="transition hover:text-white">
                                Home
                            </Link>
                            <span>/</span>
                            <span className="text-white/65">ni3 Alternative</span>
                        </nav>

                        <div className="grid items-center gap-10 lg:grid-cols-[1.04fr_0.96fr]">
                            <div>
                                <div className="mb-5 flex flex-wrap gap-2">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-red-300">
                                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
                                        ni3.app offline
                                    </span>
                                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-emerald-300">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                        NeamX active
                                    </span>
                                </div>

                                <h1 className="max-w-4xl text-4xl font-black leading-[1.03] tracking-tight text-white sm:text-5xl md:text-6xl xl:text-7xl">
                                    ni3 shut down?
                                    <span className="block bg-gradient-to-r from-[#FF2D87] via-[#FF62AA] to-white bg-clip-text text-transparent">
                                        Switch to NeamX.
                                    </span>
                                </h1>

                                <p className="mt-6 max-w-2xl text-base leading-8 text-white/58 md:text-lg">
                                    If ni3.app stopped working for you, NeamX is the fastest
                                    replacement for creating high-converting YouTube thumbnails
                                    with AI. Generate polished, click-optimized thumbnails from a
                                    simple video title in about 60 seconds.
                                </p>

                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Link
                                        href="/thumbnail"
                                        className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#FF2D87] px-8 text-base font-black text-white shadow-2xl shadow-[#FF2D87]/25 transition hover:bg-[#ff4d9e] hover:shadow-[#FF2D87]/35 active:scale-[0.98]"
                                    >
                                        Try NeamX Now
                                        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                                    </Link>
                                    <a
                                        href="#comparison"
                                        className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-8 text-base font-bold text-white/75 backdrop-blur transition hover:bg-white/[0.08] hover:text-white"
                                    >
                                        Compare With ni3
                                        <ChevronDown className="h-4 w-4" />
                                    </a>
                                </div>

                                <div className="mt-8 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
                                    {[
                                        {
                                            icon: Globe,
                                            label: "550,000+ creators",
                                        },
                                        {
                                            icon: Zap,
                                            label: "60-sec generation",
                                        },
                                        {
                                            icon: Shield,
                                            label: "No card required",
                                        },
                                    ].map(({ icon: Icon, label }) => (
                                        <div
                                            key={label}
                                            className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm font-semibold text-white/55 backdrop-blur"
                                        >
                                            <Icon className="h-4 w-4 text-[#FF2D87]" />
                                            {label}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Hero Visual */}
                            <div className="relative">
                                <div className="absolute inset-0 rounded-[2rem] bg-[#FF2D87]/20 blur-[80px]" />

                                <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.055] p-3 shadow-2xl shadow-black/50 backdrop-blur-xl">
                                    <div className="rounded-[1.5rem] border border-white/[0.08] bg-[#09090d] p-4">
                                        <div className="mb-4 flex items-center justify-between">
                                            <div>
                                                <p className="text-xs font-black uppercase tracking-[0.22em] text-[#FF2D87]">
                                                    NeamX Generator
                                                </p>
                                                <p className="mt-1 text-sm text-white/45">
                                                    AI thumbnail output preview
                                                </p>
                                            </div>
                                            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-black text-emerald-300">
                                                Live
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            {thumbnailImages.slice(0, 4).map((img, i) => (
                                                <div
                                                    key={img.src}
                                                    className={`relative aspect-video overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.04] ${i === 0 ? "col-span-2" : ""
                                                        }`}
                                                >
                                                    <Image
                                                        src={img.src}
                                                        alt={img.alt}
                                                        fill
                                                        priority={i === 0}
                                                        className="object-cover"
                                                        sizes="(max-width: 1024px) 90vw, 560px"
                                                    />
                                                </div>
                                            ))}
                                        </div>

                                        <div className="mt-4 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF2D87]/15">
                                                    <Sparkles className="h-5 w-5 text-[#FF2D87]" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-bold text-white">
                                                        “I Tried Living Like MrBeast For 24 Hours”
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-white/35">
                                                        Generated thumbnail in under 60 seconds
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>


                            </div>
                        </div>
                    </div>
                </section>

                {/* PROBLEM / WHAT HAPPENED */}
                <section className="border-y border-white/[0.06] bg-white/[0.025] py-14 md:py-20">
                    <div className="mx-auto max-w-7xl px-4">
                        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
                            <div>
                                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-red-300">
                                    <AlertTriangle className="h-3.5 w-3.5" />
                                    Creator alert
                                </span>
                                <h2 className="text-3xl font-black tracking-tight text-white md:text-5xl">
                                    What happened to ni3?
                                </h2>
                            </div>

                            <div className="rounded-[2rem] border border-white/[0.08] bg-[#0d0d12] p-6 md:p-8">
                                <div className="space-y-5 text-base leading-8 text-white/58 md:text-lg">
                                    <p>
                                        ni3, also known as ni3.app, was an AI thumbnail maker used
                                        by YouTube creators for fast thumbnail generation. As of
                                        2026,{" "}
                                        <strong className="font-bold text-white">
                                            the site is no longer available
                                        </strong>{" "}
                                        and the service is not accessible.
                                    </p>
                                    <p>
                                        If your thumbnail workflow depended on ni3, you need a
                                        reliable replacement that can generate polished YouTube
                                        thumbnails quickly, support creator faces, and stay focused
                                        on click-through rate.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* WHY NEAMX */}
                <section className="py-16 md:py-24">
                    <div className="mx-auto max-w-7xl px-4">
                        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
                            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#FF2D87]/20 bg-[#FF2D87]/10 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-[#FF8BBE]">
                                <Rocket className="h-3.5 w-3.5" />
                                Best replacement
                            </span>
                            <h2 className="text-3xl font-black tracking-tight text-white md:text-5xl">
                                Meet the best ni3 alternative for AI thumbnails.
                            </h2>
                            <p className="mt-5 text-base leading-8 text-white/55 md:text-lg">
                                NeamX helps creators generate thumbnail concepts, visuals, and
                                YouTube-ready designs without hiring a designer or spending
                                hours in Photoshop.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {features.map((feature) => {
                                const Icon = feature.icon;

                                return (
                                    <div
                                        key={feature.title}
                                        className="group relative overflow-hidden rounded-[1.6rem] border border-white/[0.08] bg-white/[0.035] p-6 transition hover:-translate-y-1 hover:border-[#FF2D87]/35 hover:bg-white/[0.055]"
                                    >
                                        <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-[#FF2D87]/10 blur-2xl transition group-hover:bg-[#FF2D87]/20" />
                                        <div className="relative">
                                            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FF2D87]/20 bg-[#FF2D87]/10">
                                                <Icon className="h-5 w-5 text-[#FF2D87]" />
                                            </div>
                                            <h3 className="text-lg font-black text-white">
                                                {feature.title}
                                            </h3>
                                            <p className="mt-3 text-sm leading-6 text-white/48">
                                                {feature.body}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* SHOWCASE */}
                <section className="relative overflow-hidden border-y border-white/[0.06] bg-[#09090d] py-16 md:py-24">
                    <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_0%,rgba(255,45,135,0.12),transparent_45%)]" />

                    <div className="relative mx-auto max-w-7xl px-4">
                        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                            <div>
                                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-black uppercase tracking-wide text-white/55">
                                    <Layers className="h-3.5 w-3.5 text-[#FF2D87]" />
                                    Thumbnail examples
                                </span>
                                <h2 className="max-w-2xl text-3xl font-black tracking-tight text-white md:text-5xl">
                                    AI thumbnails made for modern YouTube.
                                </h2>
                            </div>
                            <p className="max-w-md text-sm leading-6 text-white/45 md:text-base">
                                Generate bold, high-contrast thumbnails for different niches
                                with title-aware prompts and visual styles.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
                            {thumbnailImages.map((img, i) => (
                                <div
                                    key={img.src}
                                    className="group relative aspect-video overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] shadow-2xl shadow-black/30"
                                >
                                    <Image
                                        src={img.src}
                                        alt={img.alt}
                                        fill
                                        className="object-cover transition duration-500 group-hover:scale-105"
                                        sizes="(max-width: 768px) 50vw, 33vw"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent opacity-0 transition group-hover:opacity-100" />
                                </div>
                            ))}
                        </div>

                        <p className="mt-5 text-center text-xs text-white/32">
                            Example thumbnail outputs generated with NeamX AI.
                        </p>
                    </div>
                </section>

                {/* COMPARISON */}
                <section id="comparison" className="py-16 md:py-24">
                    <div className="mx-auto max-w-7xl px-4">
                        <div className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
                            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-emerald-300">
                                <BadgeCheck className="h-3.5 w-3.5" />
                                Side-by-side comparison
                            </span>
                            <h2 className="text-3xl font-black tracking-tight text-white md:text-5xl">
                                NeamX vs ni3
                            </h2>
                            <p className="mt-5 text-base leading-7 text-white/50">
                                Here is what creators get when switching from ni3 to NeamX.
                            </p>
                        </div>

                        {/* Mobile */}
                        <div className="mx-auto grid max-w-xl gap-3 md:hidden">
                            {comparisonRows.map((row) => (
                                <div
                                    key={row.feature}
                                    className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035]"
                                >
                                    <div className="border-b border-white/[0.06] px-4 py-3">
                                        <p className="text-xs font-black uppercase tracking-wide text-white/45">
                                            {row.feature}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 divide-x divide-white/[0.06]">
                                        <div className="bg-[#FF2D87]/[0.05] p-4 text-center">
                                            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#FF6FAC]">
                                                NeamX
                                            </p>
                                            <ComparisonValue value={row.neamx} />
                                        </div>
                                        <div className="p-4 text-center">
                                            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.18em] text-white/35">
                                                ni3
                                            </p>
                                            <ComparisonValue value={row.ni3} muted />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Desktop */}
                        <div className="mx-auto hidden max-w-4xl overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#0d0d12] shadow-2xl shadow-black/40 md:block">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="border-b border-white/[0.08]">
                                        <th className="w-[34%] px-6 py-6 text-left text-sm font-bold text-white/45">
                                            Feature
                                        </th>
                                        <th className="px-6 py-6 text-center">
                                            <div className="inline-flex flex-col items-center gap-2">
                                                <span className="bg-gradient-to-r from-[#FF2D87] to-[#FF8BBE] bg-clip-text text-xl font-black text-transparent">
                                                    NeamX
                                                </span>
                                                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-emerald-300">
                                                    Recommended
                                                </span>
                                            </div>
                                        </th>
                                        <th className="px-6 py-6 text-center">
                                            <div className="inline-flex flex-col items-center gap-2">
                                                <span className="text-xl font-black text-white/35">
                                                    ni3
                                                </span>
                                                <span className="rounded-full border border-red-400/20 bg-red-400/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-red-300">
                                                    Offline
                                                </span>
                                            </div>
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-white/[0.055]">
                                    {comparisonRows.map((row) => (
                                        <tr key={row.feature} className="transition hover:bg-white/[0.025]">
                                            <td className="px-6 py-5 text-sm font-bold text-white">
                                                {row.feature}
                                            </td>
                                            <td className="bg-[#FF2D87]/[0.025] px-6 py-5 text-center">
                                                <ComparisonValue value={row.neamx} />
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <ComparisonValue value={row.ni3} muted />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                {/* STEPS */}
                <section className="border-y border-white/[0.06] bg-white/[0.025] py-16 md:py-24">
                    <div className="mx-auto max-w-7xl px-4">
                        <div className="mx-auto mb-12 max-w-3xl text-center">
                            <h2 className="text-3xl font-black tracking-tight text-white md:text-5xl">
                                How to switch from ni3 to NeamX
                            </h2>
                            <p className="mt-5 text-base leading-7 text-white/50">
                                No complicated setup. If you used ni3, NeamX will feel simple
                                immediately.
                            </p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            {steps.map((step, index) => (
                                <div
                                    key={step.step}
                                    className="relative overflow-hidden rounded-[1.6rem] border border-white/[0.08] bg-[#0d0d12] p-6"
                                >
                                    {index < steps.length - 1 && (
                                        <div className="absolute right-[-18px] top-10 hidden h-px w-10 bg-gradient-to-r from-[#FF2D87] to-transparent md:block" />
                                    )}

                                    <div className="mb-8 flex items-center justify-between">
                                        <span className="rounded-full border border-[#FF2D87]/20 bg-[#FF2D87]/10 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-[#FF7AB4]">
                                            Step {step.step}
                                        </span>
                                        <PlayCircle className="h-5 w-5 text-white/20" />
                                    </div>

                                    <h3 className="text-xl font-black text-white">
                                        {step.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-6 text-white/48">
                                        {step.desc}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="mx-auto mt-10 max-w-2xl rounded-[1.5rem] border border-[#FF2D87]/20 bg-[#FF2D87]/[0.055] p-5 text-center">
                            <p className="text-sm leading-6 text-white/65">
                                NeamX is optimized for YouTube CTR, so you can create stronger
                                thumbnails with less manual design work.
                            </p>
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="relative overflow-hidden py-16 md:py-24">
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute left-1/2 top-1/2 h-[420px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF2D87]/12 blur-[130px]" />
                    </div>

                    <div className="relative mx-auto max-w-5xl px-4">
                        <div className="overflow-hidden rounded-[2.2rem] border border-white/10 bg-white/[0.055] p-6 text-center shadow-2xl shadow-black/50 backdrop-blur-xl md:p-12">
                            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-3xl border border-[#FF2D87]/25 bg-[#FF2D87]/12">
                                <Sparkles className="h-7 w-7 text-[#FF2D87]" />
                            </div>

                            <h2 className="mx-auto max-w-3xl text-3xl font-black tracking-tight text-white md:text-5xl">
                                Start generating thumbnails today.
                                <span className="block bg-gradient-to-r from-[#FF2D87] to-[#FF8BBE] bg-clip-text text-transparent">
                                    Fast. Powerful. Built for Creators.
                                </span>
                            </h2>

                            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-white/55 md:text-lg">
                                Join creators using NeamX as their AI thumbnail workflow after
                                ni3 shut down.
                            </p>

                            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                                <Link
                                    href="/thumbnail"
                                    className="group inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#FF2D87] px-8 text-base font-black text-white shadow-2xl shadow-[#FF2D87]/25 transition hover:bg-[#FF4D9E] active:scale-[0.98] sm:w-auto"
                                >
                                    Generate Your First Thumbnail
                                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                                </Link>
                                <Link
                                    href="/pricing"
                                    className="inline-flex h-14 w-full items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-8 text-base font-bold text-white/70 transition hover:bg-white/[0.08] hover:text-white sm:w-auto"
                                >
                                    View Pricing
                                </Link>
                            </div>

                            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-semibold text-white/42">
                                {[
                                    "Affordable plans",
                                    "Fast setup",
                                    "Commercial use",
                                ].map((item) => (
                                    <span key={item} className="flex items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-emerald-300" />
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* FAQ */}
                <section className="border-t border-white/[0.06] bg-[#09090d] py-16 md:py-24">
                    <div className="mx-auto max-w-3xl px-4">
                        <div className="mb-10 text-center">
                            <h2 className="text-3xl font-black tracking-tight text-white md:text-5xl">
                                Frequently asked questions
                            </h2>
                            <p className="mt-4 text-base leading-7 text-white/50">
                                Everything creators need to know about replacing ni3 with NeamX.
                            </p>
                        </div>

                        <div className="space-y-3">
                            {faqData.map((faq) => (
                                <details
                                    key={faq.question}
                                    className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] transition hover:border-white/[0.14] open:border-[#FF2D87]/30 open:bg-[#FF2D87]/[0.045]"
                                >
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-5 p-5 md:p-6 [&::-webkit-details-marker]:hidden">
                                        <h3 className="text-left text-sm font-black leading-6 text-white md:text-base">
                                            {faq.question}
                                        </h3>
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] transition group-open:bg-[#FF2D87]/15">
                                            <ChevronDown className="h-4 w-4 text-white/45 transition group-open:rotate-180 group-open:text-[#FF6FAC]" />
                                        </span>
                                    </summary>

                                    <div className="px-5 pb-5 md:px-6 md:pb-6">
                                        <p className="text-sm leading-7 text-white/52">
                                            {faq.answer}
                                        </p>
                                    </div>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                <FAQSchema faqs={faqData} />

                {/* TOOLS */}
                <section className="border-t border-white/[0.06] py-16 md:py-24">
                    <div className="mx-auto max-w-7xl px-4">
                        <div className="mx-auto mb-10 max-w-3xl text-center">
                            <h2 className="text-3xl font-black tracking-tight text-white md:text-4xl">
                                Explore more free YouTube tools
                            </h2>
                            <p className="mt-4 text-base leading-7 text-white/50">
                                Use NeamX to improve every part of your YouTube workflow.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {tools.map((tool) => {
                                const Icon = tool.icon;

                                return (
                                    <Link
                                        key={tool.title}
                                        href={tool.href}
                                        className="group rounded-[1.45rem] border border-white/[0.08] bg-white/[0.035] p-5 transition hover:-translate-y-1 hover:border-[#FF2D87]/30 hover:bg-white/[0.055]"
                                    >
                                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#FF2D87]/20 bg-[#FF2D87]/10">
                                            <Icon className="h-5 w-5 text-[#FF2D87]" />
                                        </div>
                                        <h3 className="text-base font-black text-white transition group-hover:text-[#FF78B3]">
                                            {tool.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-white/42">
                                            {tool.desc}
                                        </p>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* SEO PARAGRAPH */}
                <section className="px-4 pb-14">
                    <div className="mx-auto max-w-3xl text-center">
                        <p className="text-xs leading-6 text-white/28">
                            NeamX is the best ni3 alternative available in 2026. As a free AI
                            thumbnail maker built for YouTube, NeamX generates complete,
                            click-optimized thumbnails from just a video title in 60 seconds.
                            With automatic face integration, niche-trained AI for Gaming,
                            Vlogs, Finance, Fitness, Tech, and Education content, and daily
                            free generations with no credit card required, NeamX is a go-to
                            thumbnail tool for creators switching from ni3.app.
                        </p>
                    </div>
                </section>

                <Footer />
            </div>
        </>
    );
}