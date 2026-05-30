'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, X, ShieldCheck, Trophy } from 'lucide-react';

interface InsufficientCreditsMessageProps {
    isOpen: boolean;
    onClose: () => void;
}

export const InsufficientCreditsMessage: React.FC<InsufficientCreditsMessageProps> = ({ isOpen, onClose }) => {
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
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                >
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        onClick={onClose}
                        aria-hidden="true"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ type: 'spring', duration: 0.35, bounce: 0.2 }}
                        className="relative w-full max-w-[380px] z-10"
                    >
                        <div className="relative overflow-hidden rounded-3xl bg-zinc-950 border border-white/[0.08] p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
                            {/* Accent Glow */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-32 bg-[#FF2D87]/10 blur-[40px] rounded-full pointer-events-none" />

                            {/* Close button */}
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close"
                                className="absolute top-3 right-3 p-1.5 rounded-lg text-white/30 hover:text-white hover:bg-white/[0.07] transition-all duration-150 cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            {/* Icon */}
                            <div className="relative mx-auto mt-2 mb-4 w-12 h-12 rounded-2xl bg-[#FF2D87]/15 border border-[#FF2D87]/25 flex items-center justify-center">
                                <Sparkles className="w-5 h-5 text-[#FF4D9E]" />
                            </div>

                            {/* Text */}
                            <h3 className="text-lg font-bold text-white tracking-tight leading-snug mb-2">
                                Insufficient Credits
                            </h3>
                            <p className="text-xs text-zinc-400 leading-relaxed max-w-[280px] mx-auto mb-6">
                                You do not have enough credits for this action. Add credits or upgrade your plan.
                            </p>

                            {/* Actions */}
                            <div className="space-y-2.5">
                                <Link href="/pricing" className="block w-full" onClick={onClose}>
                                    <button className="w-full h-11 flex items-center justify-center gap-1.5 rounded-xl bg-[#FF2D87] hover:bg-[#FF4D9E] text-white text-xs font-bold transition-all duration-200 shadow-lg shadow-[#FF2D87]/20 active:scale-[0.98] cursor-pointer">
                                        Get More Credits
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </Link>

                                {/* Earn Free Credits — temporarily commented out
                                <Link href="/free-credits" className="block w-full" onClick={onClose}>
                                    <button className="w-full h-11 flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/10 text-xs font-bold transition-all duration-200 active:scale-[0.98] cursor-pointer">
                                        <Trophy className="w-3.5 h-3.5 text-amber-400" />
                                        Earn Free Credits
                                    </button>
                                </Link>
                                */}
                            </div>

                            {/* Trust Badge */}
                            <div className="flex items-center justify-center gap-1.5 mt-5 pt-4 border-t border-white/5 text-[9px] text-zinc-500">
                                <ShieldCheck className="w-3.5 h-3.5 text-zinc-600" />
                                <span>Credits are non-refundable.</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
