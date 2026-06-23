"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';

interface StylesPromoVideoProps {
    isVisible: boolean;
    onClose: () => void;
}

export const StylesPromoVideo: React.FC<StylesPromoVideoProps> = React.memo(({ isVisible, onClose }) => {
    return (
        <AnimatePresence>
            {isVisible && (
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
                                onClick={onClose}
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
                                src="https://www.youtube.com/embed/TFYMBG1ULgs?autoplay=1&mute=1&loop=1&controls=1&modestbranding=1&rel=0"
                                title="Styles in NeamX"
                                allow="autoplay; encrypted-media; fullscreen"
                                allowFullScreen
                            />
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
});

StylesPromoVideo.displayName = 'StylesPromoVideo';
