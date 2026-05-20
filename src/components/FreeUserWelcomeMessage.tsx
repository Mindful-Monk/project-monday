'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sparkles, ArrowRight, Zap, Trophy, Check,
    ShieldCheck, Star, X
} from 'lucide-react';

interface FreeUserWelcomeMessageProps {
    isOpen: boolean;
    onClose: () => void;
}

export const FreeUserWelcomeMessage: React.FC<FreeUserWelcomeMessageProps> = ({ isOpen, onClose }) => {
    const [isIndia, setIsIndia] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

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

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto"
                    role="dialog"
                    aria-modal="true"
                >
                    {/* Backdrop with higher blur for premium focus */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="absolute inset-0 bg-black/85 backdrop-blur-lg"
                        onClick={onClose}
                        aria-hidden="true"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 15 }}
                        transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
                        className="relative w-full max-w-2xl z-10 my-8"
                    >
                        <div className="relative rounded-[28px] overflow-hidden border border-white/10 bg-zinc-950 p-6 sm:p-8 md:p-9 shadow-[0_32px_96px_rgba(0,0,0,0.95)]">
                            {/* Premium Grid Pattern Layer */}
                            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none opacity-60" />

                            {/* Ambient Glowing Blobs */}
                            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[350px] h-[350px] bg-[#FF2D87]/[0.12] rounded-full blur-[100px] pointer-events-none" />
                            <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-purple-600/[0.08] rounded-full blur-[100px] pointer-events-none" />

                            {/* Close Button - Premium Circle style */}
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close"
                                className="absolute top-4 right-4 z-20 p-2.5 rounded-full border border-white/5 bg-zinc-900/40 text-white/40 hover:text-white hover:bg-zinc-800/80 hover:border-white/10 transition-all duration-200 cursor-pointer shadow-md"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            {/* Content Header with Social Proof */}
                            <div className="relative z-10 flex flex-col items-center text-center max-w-lg mx-auto mb-8">
                                {/* Social Proof Badge */}
                                <motion.div
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-white/[0.03] border border-white/10 text-zinc-300 mb-4 shadow-[0_2px_12px_rgba(0,0,0,0.4)] backdrop-blur-md"
                                >
                                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
                                    <span>Trusted by 550,000+ creators</span>
                                </motion.div>

                                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-100 to-zinc-400 tracking-tight leading-tight mb-3">
                                    Generate High-CTR Thumbnails
                                </h2>

                                <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                                    Buy a plan or earn free credits.
                                </p>
                            </div>

                            {/* Tracks Grid (Pricing Plan vs Earn Free Credits) */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">

                                {/* Track 1: Upgrade to Plan (Subscription or India Credits) - Primary Recommended Card */}
                                <motion.div
                                    whileHover={{ scale: 1.01, translateY: -2 }}
                                    className="relative rounded-2xl p-5 bg-zinc-900/60 border border-[#FF2D87]/30 hover:border-[#FF2D87]/50 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-[0_12px_40px_rgba(255,45,135,0.03)]"
                                >
                                    {/* Delicate Inner Pink Glow */}
                                    <div className="absolute inset-0 bg-gradient-to-b from-[#FF2D87]/[0.02] to-transparent pointer-events-none" />


                                    <div>
                                        <div className="flex items-center gap-2.5 mb-4">
                                            <div className="w-9 h-9 rounded-xl bg-[#FF2D87]/15 border border-[#FF2D87]/25 flex items-center justify-center shadow-inner">
                                                <Zap className="w-4 h-4 text-[#FF4D9E]" />
                                            </div>
                                            <div>
                                                <h3 className="text-base font-extrabold text-white tracking-wide leading-none">
                                                    {isIndia ? "Get Credits" : "Subscribe Plus"}
                                                </h3>
                                                <span className="text-[10px] text-zinc-500">Unlock full access</span>
                                            </div>
                                        </div>

                                        {/* Plan Pricing */}
                                        <div className="mb-4">
                                            {isIndia ? (
                                                <div className="flex flex-col">
                                                    <div className="flex items-baseline gap-1">
                                                        <span className="text-xs font-semibold text-zinc-500">Starts at</span>
                                                        <span className="text-3xl font-black text-white tracking-tight">₹299</span>
                                                        <span className="text-[9px] font-semibold text-zinc-400 px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/5 ml-1">one-time</span>
                                                    </div>
                                                    <p className="text-[10px] text-zinc-500 mt-1.5">
                                                        Pay as you go. No automatic recurring fees.
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col">
                                                    <div className="flex items-baseline gap-1">
                                                        <span className="text-xs font-semibold text-zinc-500">Just</span>
                                                        <span className="text-3xl font-black text-white tracking-tight">$7</span>
                                                        <span className="text-xs text-zinc-500">/mo</span>
                                                    </div>
                                                    <p className="text-[10px] text-zinc-500 mt-1.5">
                                                        Includes 240 credits/yr, advanced models & custom styles.
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Divider */}
                                        <div className="h-[1px] bg-white/5 my-4" />

                                        {/* Features list */}
                                        <ul className="space-y-3 mb-6">
                                            {[
                                                "Generate high-CTR thumbnails with V4 model",
                                                "Use your own face in thumbnails",
                                                "Generate thumbnails in your style",
                                            ].map((feat, idx) => (
                                                <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300 leading-tight">
                                                    <div className="w-4 h-4 rounded-full bg-[#FF2D87]/15 border border-[#FF2D87]/30 flex items-center justify-center shrink-0 mt-0.5">
                                                        <Check className="w-2.5 h-2.5 text-[#FF2D87]" />
                                                    </div>
                                                    <span>{feat}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <Link href="/pricing" className="block w-full" onClick={onClose}>
                                        <button className="w-full h-11 flex items-center justify-center gap-1.5 rounded-xl bg-[#FF2D87] hover:bg-[#FF4D9E] text-white text-xs font-semibold transition-all duration-300 shadow-[0_4px_20px_rgba(255,45,135,0.25)] hover:shadow-[0_4px_25px_rgba(255,45,135,0.4)] active:scale-[0.98] cursor-pointer group relative overflow-hidden">
                                            {/* Shimmer sheen layer using motion */}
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
                                                {isIndia ? "View Credit Plans" : "Upgrade Plan"}
                                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                            </span>
                                        </button>
                                    </Link>
                                </motion.div>

                                {/* Track 2: Earn Free Credits - Styled Secondary */}
                                <motion.div
                                    whileHover={{ scale: 1.01, translateY: -2 }}
                                    className="relative rounded-2xl p-5 bg-zinc-900/40 border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-lg"
                                >
                                    <div>
                                        <div className="flex items-center gap-2.5 mb-4">
                                            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center">
                                                <Trophy className="w-4 h-4 text-amber-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-base font-extrabold text-white tracking-wide leading-none">Earn Free Credits</h3>
                                                <span className="text-[10px] text-zinc-500">No purchase needed</span>
                                            </div>
                                        </div>

                                        <div className="mb-4">
                                            <div className="flex items-baseline gap-1">
                                                <span className="text-xs font-semibold text-zinc-500">Up to</span>
                                                <span className="text-3xl font-black text-white tracking-tight">10,000</span>
                                                <span className="text-[9px] font-semibold text-zinc-400 px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/5 ml-1">free</span>
                                            </div>
                                            <p className="text-[10px] text-zinc-500 mt-1.5">
                                                Complete quick tasks to fuel your creative journey.
                                            </p>
                                        </div>

                                        {/* Divider */}
                                        <div className="h-[1px] bg-white/5 my-4" />

                                        {/* Task List Preview */}
                                        <ul className="space-y-3 mb-6">
                                            {[
                                                "Tag us on social — up to 50 credits",
                                                "Give us product feedback — up to 50 credits",
                                                "Create a review video — up to 100 credits",
                                            ].map((task, idx) => (
                                                <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300 leading-tight">
                                                    <div className="w-4 h-4 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                                        <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                                                    </div>
                                                    <span>{task}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <Link href="/free-credits" className="block w-full" onClick={onClose}>
                                        <button className="w-full h-11 flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/[0.08] hover:border-white/[0.15] text-xs font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer group">
                                            Earn Credits
                                            <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                                        </button>
                                    </Link>
                                </motion.div>

                            </div>

                            {/* Trust Footer */}
                            <div className="flex items-center justify-center gap-2 mt-8 pt-6 border-t border-white/5 relative z-10 text-zinc-500">
                                <ShieldCheck className="w-4 h-4 text-zinc-500" />
                                <span className="text-[11px]">Safe, secure payments.</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
