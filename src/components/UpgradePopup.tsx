'use client'

import React from 'react';
import { Sparkles, ArrowRight, X } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

interface UpgradePopupProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    description?: React.ReactNode;
}

export const UpgradePopup: React.FC<UpgradePopupProps> = ({
    isOpen,
    onClose,
    title = 'Unlock this feature',
    description,
}) => {
    const [mounted, setMounted] = React.useState(false);

    // Close on Escape
    React.useEffect(() => {
        setMounted(true);
        if (!isOpen) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [isOpen, onClose]);

    if (!mounted) return null;

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="upgrade-popup-title"
                >
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                        onClick={onClose}
                        aria-hidden="true"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ type: 'spring', duration: 0.35, bounce: 0.2 }}
                        className="relative w-full max-w-[360px]"
                    >
                        <div className="relative overflow-hidden rounded-2xl bg-[#111] border border-white/[0.08] shadow-[0_24px_80px_rgba(0,0,0,0.7)]">

                            {/* Magenta glow — top center */}
                            <div
                                className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-32 bg-[#FF2D87]/15 blur-[50px] rounded-full pointer-events-none"
                                aria-hidden="true"
                            />

                            {/* Subtle magenta top border accent */}
                            <div
                                className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#FF2D87]/40 to-transparent"
                                aria-hidden="true"
                            />

                            {/* Close button */}
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close"
                                className="absolute top-3 right-3 z-20 p-1.5 rounded-lg text-white/30 hover:text-white hover:bg-white/[0.07] transition-all duration-150"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>

                            {/* Content */}
                            <div className="relative z-10 px-6 pt-8 pb-6 flex flex-col items-center text-center gap-5">

                                {/* Icon */}
                                <div className="relative">
                                    <div className="absolute inset-0 bg-[#FF2D87]/20 blur-xl rounded-full" />
                                    <div className="relative w-14 h-14 rounded-2xl bg-[#FF2D87]/10 border border-[#FF2D87]/20 flex items-center justify-center">
                                        <Sparkles className="w-6 h-6 text-[#FF2D87]" />
                                    </div>
                                </div>

                                {/* Text */}
                                <div className="space-y-2">
                                    <h3
                                        id="upgrade-popup-title"
                                        className="text-lg font-bold text-white tracking-tight leading-snug"
                                    >
                                        {title}
                                    </h3>
                                    <p className="text-sm text-zinc-400 leading-relaxed max-w-[260px] mx-auto">
                                        {description ?? (
                                            <>
                                                Upgrade to{' '}
                                                <span className="text-[#FF2D87] font-medium">Pro</span>{' '}
                                                to unlock this feature and generate better thumbnails.
                                            </>
                                        )}
                                    </p>
                                </div>

                                {/* CTA */}
                                <div className="w-full space-y-2.5">
                                    <Link href="/pricing" className="block w-full" onClick={onClose}>
                                        <motion.button
                                            type="button"
                                            whileHover={{ scale: 1.015 }}
                                            whileTap={{ scale: 0.985 }}
                                            className="w-full py-3 bg-[#FF2D87] hover:bg-[#FF4D9E] text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-[0_0_24px_rgba(255,45,135,0.25)]"
                                        >
                                            See Plans
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </motion.button>
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="w-full py-2.5 text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
                                    >
                                        Maybe later
                                    </button>
                                </div>

                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    );
};