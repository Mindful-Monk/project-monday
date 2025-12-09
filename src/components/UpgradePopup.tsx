import React from 'react';
import { Sparkles, ArrowRight, X } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

interface UpgradePopupProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    description?: React.ReactNode;
}

export const UpgradePopup: React.FC<UpgradePopupProps> = ({
    isOpen,
    onClose,
    title = "Unlock Premium Features",
    description
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
                        className="relative w-full max-w-sm"
                    >
                        <div className="relative overflow-hidden rounded-2xl bg-[#0F0F16] border border-white/10 shadow-2xl">

                            {/* Animated Border Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 opacity-60 blur-sm pointer-events-none" />

                            {/* Main Card Content Overlay to ensure background is dark */}
                            <div className="absolute inset-[1px] bg-[#0F0F16] rounded-2xl" />

                            {/* Close Button */}
                            <button
                                type="button"
                                onClick={onClose}
                                className="absolute top-3 right-3 z-20 p-2 rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            {/* Content */}
                            <div className="relative p-6 text-center space-y-6 z-10">

                                {/* Decorative Background */}
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-purple-500/20 blur-[60px] rounded-full pointer-events-none" />

                                {/* Icon */}
                                <div className="relative mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-900 border border-white/10 flex items-center justify-center shadow-lg group">
                                    <div className="absolute inset-0 bg-purple-500/20 rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <Sparkles className="w-8 h-8 text-purple-400 relative z-10" />
                                </div>

                                {/* Text */}
                                <div className="space-y-2">
                                    <h3 className="text-xl font-bold text-white tracking-tight">
                                        {title}
                                    </h3>
                                    <p className="text-gray-400 text-sm leading-relaxed max-w-[260px] mx-auto">
                                        {description || (
                                            <>
                                                Upgrade to <span className="text-purple-300 font-medium">Plus</span> or <span className="text-purple-300 font-medium">Pro</span> to unlock this feature and more.
                                            </>
                                        )}
                                    </p>
                                </div>

                                {/* Button */}
                                <Link href="/pricing" className="block w-full">
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="w-full py-3.5 bg-white text-black font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-purple-900/10 hover:bg-gray-50 transition-colors"
                                    >
                                        <span>Upgrade Plan</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </motion.button>
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
