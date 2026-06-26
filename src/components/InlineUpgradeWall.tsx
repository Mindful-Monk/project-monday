'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react';

interface InlineUpgradeWallProps {
    isVisible: boolean;
    isMockLoading?: boolean;
}

const PLACEHOLDER_IMAGES = [
    '/showcaseImg/before-after-1.webp',
    '/showcaseImg/before-after-2.webp',
    '/showcaseImg/before-after-3.webp',
    '/showcaseImg/before-after-4.webp',
    '/showcaseImg/before-after-5.webp',
    '/showcaseImg/before-after-6.webp',
    '/showcaseImg/use-your-face-in-neamx-1.webp',
    '/showcaseImg/use-your-style-in-neamx.webp',
    '/style/3DPop-Out.webp',
    '/style/animatedConcept.webp',
    '/style/beforeAfter.webp',
    '/style/darkContrast.webp',
    '/style/minimalistClean.webp',
    '/style/mrbeast.webp',
    '/style/neonGlow.webp',
    '/style/numberedList.webp',
    '/style/reactionFace.webp',
    '/style/redArrows.webp',
    '/style/textFocused.webp',
];

// ──────────────────────────────────────────────────────
// ISOLATED SUB-COMPONENT FOR STATUS TEXT RENDER CYCLES
// Prevents parent component re-renders every 500ms
// ──────────────────────────────────────────────────────
const LoadingStatusText: React.FC = () => {
    const [statusText, setStatusText] = useState('Analyzing video title...');

    useEffect(() => {
        const statuses = [
            'Analyzing video title...',
            'Composing layout structures...',
            'Selecting style templates...',
            'Applying contrast filters...',
            'Rendering thumbnail layers...',
            'Finalizing preview assets...'
        ];

        let index = 0;
        setStatusText(statuses[0]);

        const interval = setInterval(() => {
            index++;
            if (index < statuses.length) {
                setStatusText(statuses[index]);
            }
        }, 500);

        return () => clearInterval(interval);
    }, []);

    return (
        <span className="text-xs sm:text-sm font-semibold tracking-wide text-white/70">
            {statusText}
        </span>
    );
};

export const InlineUpgradeWall: React.FC<InlineUpgradeWallProps> = ({ isVisible, isMockLoading = false }) => {
    const [isIndia, setIsIndia] = useState(false);
    const [placeholderImage, setPlaceholderImage] = useState('');

    // Cache-backed Geo-IP localization & asset selection
    useEffect(() => {
        if (!isVisible) return;

        // Select a random thumbnail placeholder
        const randomIndex = Math.floor(Math.random() * PLACEHOLDER_IMAGES.length);
        setPlaceholderImage(PLACEHOLDER_IMAGES[randomIndex]);

        // Check localStorage cache first to prevent redundant network lookups
        const cachedCountry = localStorage.getItem('user-country');
        if (cachedCountry) {
            setIsIndia(cachedCountry === 'IN');
            return;
        }

        // Timezone detection: India timezone names
        const tz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';
        const isIndTz = tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta';
        if (isIndTz) {
            setIsIndia(true);
            localStorage.setItem('user-country', 'IN');
            return;
        }

        // Locale check: en-IN or similar
        const isIndLocale = typeof navigator !== 'undefined' &&
            (navigator.languages?.includes('en-IN') || navigator.language === 'en-IN');
        if (isIndLocale) {
            setIsIndia(true);
            localStorage.setItem('user-country', 'IN');
            return;
        }

        // Background Geo IP check with caching
        fetch('https://ipapi.co/json/')
            .then((res) => res.json())
            .then((data) => {
                const country = data.country_code || data.country || '';
                localStorage.setItem('user-country', country);
                setIsIndia(country === 'IN');
            })
            .catch(() => {
                // Silently fail
            });
    }, [isVisible]);

    if (!isVisible) return null;

    const priceMessage = isIndia
        ? "Buy a plan to see your result — starting from ₹999"
        : "Buy a plan to see your result — starting from $7/month";

    return (
        <div
            id="upgrade-wall"
            className="w-full max-w-2xl mx-auto my-8 md:my-12 px-4 flex flex-col items-center text-center relative z-10"
        >
            <AnimatePresence mode="wait">
                {isMockLoading ? (
                    /* ── SIMPLE MOCK LOADING SCREEN ── */
                    <motion.div
                        key="loading-screen"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="w-full flex flex-col items-center"
                    >
                        <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-6">
                            Generating your thumbnail...
                        </h3>

                        <div className="relative w-full aspect-video rounded-3xl border border-white/[0.06] bg-[#0A0A0F]/90 overflow-hidden flex flex-col items-center justify-center shadow-[0_24px_80px_rgba(0,0,0,0.8)] mb-6">
                            {/* Background elements */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-[#12101B] via-[#06040A] to-[#080B14]" />
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-gradient-to-tr from-[#FF2D87]/10 to-[#8B5CF6]/10 blur-[60px]" />

                            {/* Center spinner and isolated status text */}
                            <div className="relative z-10 flex flex-col items-center gap-4">
                                <Loader2 className="w-8 h-8 text-[#FF2D87] animate-spin" strokeWidth={2} />

                                <div className="h-6 flex items-center justify-center">
                                    <LoadingStatusText />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    /* ── SIMPLE LOCKED UPGRADE WALL ── */
                    <motion.div
                        key="locked-screen"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="w-full flex flex-col items-center"
                    >
                        {/* Heading */}
                        <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-6">
                            Thumbnail Generated
                        </h3>

                        {/* 16:9 Aspect Ratio Placeholder (matching user image exactly, optimized next/image with GPU blur) */}
                        <div className="relative w-full aspect-video rounded-3xl border border-white/[0.06] bg-[#0A0A0F]/80 overflow-hidden flex flex-col items-center justify-center shadow-[0_24px_80px_rgba(0,0,0,0.8)] mb-6">

                            {/* Base abstract background gradient */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-[#12101B] via-[#06040A] to-[#080B14]" />

                            {/* Optimized Next.js Image with GPU Hardware Acceleration and blur will-change */}
                            {placeholderImage && (
                                <Image
                                    src={placeholderImage}
                                    alt="Blurred Preview"
                                    fill
                                    sizes="(max-width: 640px) 100vw, 640px"
                                    className="object-cover blur-[35px] scale-110 opacity-40 pointer-events-none transform-gpu will-change-[filter]"
                                    priority
                                />
                            )}

                            {/* Ambient glowing blobs */}
                            <div className="absolute top-1/4 left-1/3 -translate-y-1/2 w-48 h-48 rounded-full bg-[#FF2D87]/10 blur-[60px]" />
                            <div className="absolute bottom-1/4 right-1/4 w-52 h-52 rounded-full bg-[#8B5CF6]/10 blur-[60px]" />

                            {/* Center Circle & Lock Icon */}
                            <div className="relative z-10 flex flex-col items-center">
                                <div className="w-14 h-14 rounded-full border border-[#FF2D87]/60 bg-black/40 flex items-center justify-center shadow-lg">
                                    <Lock className="w-5 h-5 text-[#FF2D87]" strokeWidth={2} />
                                </div>

                                {/* Upper-case high-letter-spaced text below lock */}
                                <span className="text-[11px] font-extrabold tracking-[0.3em] text-white/50 uppercase select-none mt-5">
                                    Generation Locked
                                </span>
                            </div>
                        </div>

                        {/* Subheading Price Callout */}
                        <div className="mb-6">
                            <p className="text-zinc-300 text-sm sm:text-base font-semibold tracking-wide">
                                {priceMessage}
                            </p>
                        </div>

                        {/* Action Button */}
                        <div className="w-full flex justify-center">
                            <Link href="/pricing" className="w-full max-w-xs group">
                                <button className="w-full h-12 flex items-center justify-center gap-2 rounded-2xl bg-white hover:bg-zinc-100 text-zinc-950 text-sm font-bold tracking-wide shadow-[0_8px_20px_rgba(255,255,255,0.08)] hover:shadow-[0_12px_28px_rgba(255,255,255,0.12)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 cursor-pointer">
                                    See Plans
                                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                                </button>
                            </Link>
                        </div>

                        {/* Trust Info */}
                        <div className="flex items-center justify-center gap-1.5 mt-6 text-zinc-500 text-[10px] select-none">
                            <ShieldCheck className="w-3.5 h-3.5 text-zinc-600" />
                            <span>Safe checkout. Cancel anytime.</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
