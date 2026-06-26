'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ArrowRight, ShieldCheck, X } from 'lucide-react';

interface FreeUserWelcomeMessageProps {
    isOpen: boolean;
    onClose: () => void;
}

const PLACEHOLDER_IMAGES = [
    '/showcaseImg/up/1.1.webp',
    '/showcaseImg/up/2.1.webp',
    '/showcaseImg/up/3.1.webp',
    '/showcaseImg/up/4.1.webp',
    '/showcaseImg/up/5.1.webp',
    '/showcaseImg/up/6.1.webp',
];

export const FreeUserWelcomeMessage: React.FC<FreeUserWelcomeMessageProps> = ({ isOpen, onClose }) => {
    const [isIndia, setIsIndia] = useState(false);
    const [placeholderImage, setPlaceholderImage] = useState('');

    useEffect(() => {
        if (!isOpen) return;

        // Select a random thumbnail placeholder
        const randomIndex = Math.floor(Math.random() * PLACEHOLDER_IMAGES.length);
        setPlaceholderImage(PLACEHOLDER_IMAGES[randomIndex]);

        // Timezone detection: India timezone names
        const tz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';
        const isIndTz = tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta';
        if (isIndTz) {
            setIsIndia(true);
            return;
        }

        // Locale check: en-IN or similar
        const isIndLocale = typeof navigator !== 'undefined' &&
            (navigator.languages?.includes('en-IN') || navigator.language === 'en-IN');
        if (isIndLocale) {
            setIsIndia(true);
            return;
        }

        // Background Geo IP check
        fetch('https://ipapi.co/json/')
            .then((res) => res.json())
            .then((data) => {
                if (data.country_code === 'IN' || data.country === 'IN') {
                    setIsIndia(true);
                }
            })
            .catch(() => {
                // Silently fail
            });
    }, [isOpen]);

    // Close on Escape
    useEffect(() => {
        if (!isOpen) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [isOpen, onClose]);

    const priceMessage = isIndia
        ? "Unlock to see your result — from ₹999"
        : "Unlock to see your result — from $7/month";

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto"
                    role="dialog"
                    aria-modal="true"
                >
                    {/* Backdrop with premium blur */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                        onClick={onClose}
                        aria-hidden="true"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 15 }}
                        transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
                        className="relative w-full max-w-lg z-10 my-8"
                    >
                        <div className="relative rounded-[28px] overflow-hidden border border-white/10 bg-[#0C0C10] p-6 sm:p-8 shadow-[0_32px_96px_rgba(0,0,0,0.85)]">
                            {/* Ambient Glowing Blobs */}
                            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[280px] h-[280px] bg-[#FF2D87]/[0.1] rounded-full blur-[90px] pointer-events-none" />
                            <div className="absolute -bottom-32 -right-32 w-72 h-72 bg-purple-600/[0.06] rounded-full blur-[90px] pointer-events-none" />

                            {/* Close Button */}
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close"
                                className="absolute top-4 right-4 z-20 p-2 rounded-full border border-white/5 bg-zinc-900/40 text-white/40 hover:text-white hover:bg-zinc-800/80 hover:border-white/10 transition-all duration-200 cursor-pointer shadow-md"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            {/* Title */}
                            <div className="relative z-10 flex flex-col items-center text-center max-w-md mx-auto mb-6">
                                <h2 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-100 to-zinc-400 tracking-tight leading-tight">
                                    Your thumbnail is ready to generate
                                </h2>
                            </div>

                            {/* Redesigned 16:9 Aspect Ratio Placeholder */}
                            <div className="relative z-10 w-full aspect-video rounded-2xl border border-white/10 bg-zinc-950/60 overflow-hidden flex flex-col items-center justify-center shadow-2xl mb-6">
                                {/* Base background color */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-[#141220] via-[#08050E] to-[#0A0D18]" />

                                {/* Real thumbnail image from public folder, heavily blurred */}
                                {placeholderImage && (
                                    <img
                                        src={placeholderImage}
                                        alt="Blurred Preview"
                                        className="absolute inset-0 w-full h-full object-cover blur-[24px] scale-110 opacity-50 pointer-events-none"
                                    />
                                )}

                                {/* Colorful blobs representing elements of a rich thumbnail, blending with the image */}
                                <div className="absolute -top-10 -left-10 w-44 h-44 rounded-full bg-[#FF2D87]/20 blur-3xl animate-pulse" />
                                <div className="absolute -bottom-10 -right-10 w-48 h-48 rounded-full bg-[#8B5CF6]/15 blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                                <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-32 h-24 bg-amber-500/10 blur-3xl" />

                                {/* Blurred "subject" outline (simulating a silhouette) */}
                                <div className="absolute right-6 bottom-0 w-[30%] h-[85%] bg-gradient-to-t from-[#FF2D87]/15 to-transparent rounded-t-full blur-xl" />

                                {/* Blurred "text" outline (simulating bold thumbnail text) */}
                                <div className="absolute left-6 top-1/3 w-[45%] space-y-2">
                                    <div className="h-5 w-[75%] bg-white/5 rounded blur-[2.5px]" />
                                    <div className="h-5 w-[90%] bg-[#FF2D87]/10 rounded blur-[2.5px]" />
                                    <div className="h-5 w-[50%] bg-white/5 rounded blur-[2.5px]" />
                                </div>

                                {/* Sweeping Diagonal Shimmer Sheen */}
                                <motion.div
                                    className="absolute inset-0 w-[150%] h-full bg-gradient-to-r from-transparent via-white/[0.05] to-transparent -skew-x-12 pointer-events-none"
                                    animate={{
                                        left: ["-150%", "150%"]
                                    }}
                                    transition={{
                                        repeat: Infinity,
                                        duration: 2.8,
                                        ease: "easeInOut"
                                    }}
                                />

                                {/* Floating Lock Badge */}
                                <div className="relative z-10 flex flex-col items-center gap-2">
                                    <motion.div
                                        whileHover={{ scale: 1.05 }}
                                        className="w-12 h-12 rounded-full bg-zinc-900/90 backdrop-blur-md border border-[#FF2D87]/40 flex items-center justify-center shadow-[0_0_25px_rgba(255,45,135,0.2)] relative"
                                    >
                                        {/* Pulse ring */}
                                        <div className="absolute inset-0 rounded-full bg-[#FF2D87]/20 animate-ping opacity-60 pointer-events-none" />
                                        <Lock className="w-4 h-4 text-[#FF2D87]" />
                                    </motion.div>
                                    <span className="text-[9px] font-extrabold tracking-[0.25em] text-white/40 uppercase select-none mt-1">
                                        Generation Locked
                                    </span>
                                </div>
                            </div>

                            {/* Subheading Price Callout */}
                            <div className="relative z-10 text-center mb-6">
                                <p className="text-zinc-300 text-sm font-semibold tracking-wide">
                                    {priceMessage}
                                </p>
                            </div>

                            {/* Action Buttons */}
                            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 w-full">
                                <Link href="/pricing" className="w-full" onClick={onClose}>
                                    <button className="w-full h-11 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FF2D87] to-[#8B5CF6] hover:from-[#FF4D9E] hover:to-[#9F7AEA] text-white text-xs font-bold transition-all duration-300 shadow-[0_4px_20px_rgba(255,45,135,0.2)] hover:shadow-[0_4px_25px_rgba(255,45,135,0.35)] active:scale-[0.98] cursor-pointer group relative overflow-hidden">
                                        {/* Shimmer light beam */}
                                        <motion.div
                                            className="absolute inset-0 w-[50%] h-full bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg]"
                                            animate={{
                                                left: ["-100%", "200%"]
                                            }}
                                            transition={{
                                                repeat: Infinity,
                                                duration: 2.2,
                                                ease: "easeInOut",
                                                repeatDelay: 1.2
                                            }}
                                        />
                                        <span className="relative z-10 flex items-center gap-1.5">
                                            Start Basic Plan
                                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                        </span>
                                    </button>
                                </Link>

                                <Link href="/pricing" className="w-full" onClick={onClose}>
                                    <button className="w-full h-11 flex items-center justify-center rounded-xl bg-white/[0.03] hover:bg-white/[0.06] text-zinc-300 hover:text-white border border-white/[0.08] hover:border-white/[0.15] text-xs font-bold transition-all duration-250 active:scale-[0.98] cursor-pointer">
                                        See all plans
                                    </button>
                                </Link>
                            </div>

                            {/* Trust Footer */}
                            <div className="flex items-center justify-center gap-1.5 mt-6 pt-5 border-t border-white/5 relative z-10 text-zinc-500 text-[10px]">
                                <ShieldCheck className="w-3.5 h-3.5 text-zinc-600" />
                                <span>Safe checkout. Cancel anytime.</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
