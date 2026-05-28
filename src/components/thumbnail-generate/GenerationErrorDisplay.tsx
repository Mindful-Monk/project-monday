"use client";

import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw, Info } from "lucide-react";
import { humanizeError } from "@/lib/humanizeError";

interface GenerationErrorDisplayProps {
    message: string;
    isRetrying: boolean;
    onRetry?: () => void;
    onDismiss: () => void;
    variant?: 'error' | 'warning';
}

export const GenerationErrorDisplay: React.FC<GenerationErrorDisplayProps> = ({
    message,
    isRetrying,
    onRetry,
    onDismiss,
    variant = 'error',
}) => {
    // Use the shared humanizeError utility as a safety net
    const displayMessage = humanizeError(message);

    const isWarning = variant === 'warning';
    const isLimitOrUpgradeError = 
        message.toLowerCase().includes('limit') || 
        message.toLowerCase().includes('upgrade') ||
        message.toLowerCase().includes('credit') ||
        displayMessage.toLowerCase().includes('limit') ||
        displayMessage.toLowerCase().includes('upgrade') ||
        displayMessage.toLowerCase().includes('credit');

    // Pick colors based on variant
    const borderColor = isWarning ? 'border-amber-500/20' : 'border-red-500/20';
    const shadowColor = isWarning ? 'shadow-amber-500/5' : 'shadow-red-500/5';
    const accentGradient = isWarning
        ? 'from-transparent via-amber-500/50 to-transparent'
        : 'from-transparent via-red-500/50 to-transparent';
    const iconBg = isWarning ? 'bg-amber-500/10 border-amber-500/20' : 'bg-red-500/10 border-red-500/20';
    const iconColor = isWarning ? 'text-amber-400' : 'text-red-400';
    const glowColor = isWarning ? 'bg-amber-500/5' : 'bg-red-500/5';
    const statusDotColor = isWarning ? 'bg-amber-500/50' : 'bg-red-500/50';
    const statusLabel = isWarning ? 'Warning' : 'Error';
    const title = isLimitOrUpgradeError 
        ? 'Limit Reached' 
        : (isWarning ? 'Generation Busy' : 'Generation Failed');
    const Icon = isWarning ? Info : AlertTriangle;

    return (
        <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="my-8 md:my-16 flex items-center justify-center px-2"
        >
            <div className="w-full max-w-2xl">
                <div className={`relative rounded-2xl overflow-hidden bg-[#0a0a0a] ${borderColor} border shadow-2xl ${shadowColor}`}>
                    {/* Subtle top accent line */}
                    <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${accentGradient}`} />

                    <div className="px-6 py-8 md:px-8 md:py-10 flex flex-col items-center text-center">
                        {/* Icon */}
                        <div className="relative mb-5">
                            <div className={`w-14 h-14 rounded-2xl ${iconBg} border flex items-center justify-center`}>
                                <Icon className={`w-6 h-6 ${iconColor}`} strokeWidth={1.5} />
                            </div>
                            {/* Glow effect */}
                            <div className={`absolute inset-0 rounded-2xl ${glowColor} blur-xl`} />
                        </div>

                        {/* Title */}
                        <h3 className="text-sm font-semibold text-white/90 mb-2">
                            {title}
                        </h3>

                        {/* Error message */}
                        <p className="text-xs text-white/40 leading-relaxed max-w-md mb-6">
                            {displayMessage}
                        </p>

                        {/* Retrying indicator */}
                        {isRetrying && (
                            <div className="flex items-center gap-2 mb-5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                                <RefreshCw className="w-3 h-3 text-amber-400 animate-spin" />
                                <span className="text-[11px] text-amber-400 font-medium">
                                    Retrying automatically…
                                </span>
                            </div>
                        )}

                        {/* Action buttons */}
                        <div className="flex items-center gap-3">
                            {isLimitOrUpgradeError && (
                                <a
                                    href="/pricing"
                                    className="
                                        flex items-center gap-2 px-5 py-2.5 rounded-xl
                                        text-xs font-semibold text-white
                                        bg-gradient-to-r from-[#FF2D87] to-[#FF8FBE]
                                        hover:from-[#FF4D9E] hover:to-[#FFAFCE]
                                        shadow-lg shadow-[#FF2D87]/25
                                        transition-all duration-200 ease-out
                                        hover:scale-[1.02] active:scale-[0.98]
                                        cursor-pointer
                                    "
                                >
                                    Upgrade Now
                                </a>
                            )}
                            {onRetry && !isRetrying && !isLimitOrUpgradeError && (
                                <button
                                    onClick={onRetry}
                                    className="
                                        flex items-center gap-2 px-5 py-2.5 rounded-xl
                                        text-xs font-semibold text-white
                                        bg-[#FF2D87] hover:bg-[#FF4D9E]
                                        shadow-lg shadow-[#FF2D87]/25
                                        transition-all duration-200 ease-out
                                        hover:scale-[1.02] active:scale-[0.98]
                                        cursor-pointer
                                    "
                                >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                    Try Again
                                </button>
                            )}
                            <button
                                onClick={onDismiss}
                                className="
                                    flex items-center gap-2 px-4 py-2.5 rounded-xl
                                    text-xs font-medium text-white/40
                                    bg-white/[0.03] hover:bg-white/[0.06]
                                    border border-white/[0.06] hover:border-white/10
                                    transition-all duration-200
                                    cursor-pointer
                                "
                            >
                                Dismiss
                            </button>
                        </div>
                    </div>

                    {/* Bottom bar */}
                    <div className="px-6 py-3 border-t border-white/5 bg-black/30 flex justify-between text-[10px] text-white/20 font-mono uppercase tracking-widest">
                        <span>NeamX AI</span>
                        <div className="flex items-center gap-2">
                            <span className={`w-1.5 h-1.5 rounded-full ${statusDotColor}`} />
                            {statusLabel}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
