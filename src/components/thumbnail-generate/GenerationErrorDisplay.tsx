"use client";

import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw, Info, Sparkles } from "lucide-react";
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

    const iconColor = isLimitOrUpgradeError
        ? 'text-purple-400'
        : (isWarning ? 'text-amber-400' : 'text-red-400');

    const title = isLimitOrUpgradeError 
        ? 'Upgrade to NeamX Pro' 
        : (isWarning ? 'System Busy' : 'Generation Failed');

    const Icon = isLimitOrUpgradeError ? Sparkles : (isWarning ? Info : AlertTriangle);

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="my-6 w-full max-w-md mx-auto px-4"
        >
            <div className="flex flex-col items-center text-center py-6">
                {/* Icon */}
                <div className="mb-3.5">
                    <Icon className={`w-8 h-8 ${iconColor}`} strokeWidth={1.5} />
                </div>

                {/* Title */}
                <h4 className="text-sm font-semibold text-white/90 mb-1.5">
                    {title}
                </h4>

                {/* Error message */}
                <p className="text-xs text-white/40 leading-relaxed mb-5">
                    {displayMessage}
                </p>

                {/* Retrying indicator */}
                {isRetrying && (
                    <div className="flex items-center gap-1.5 mb-4 px-2.5 py-1 rounded-full bg-amber-500/5 border border-amber-500/10 text-amber-400">
                        <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                        <span className="text-[9px] font-semibold uppercase tracking-wider">
                            Retrying...
                        </span>
                    </div>
                )}

                {/* Action buttons */}
                <div className="flex items-center gap-2">
                    {isLimitOrUpgradeError && (
                        <a
                            href="/pricing"
                            className="
                                px-4 py-1.5 rounded-lg text-xs font-semibold text-white
                                bg-gradient-to-r from-[#FF2D87] to-[#FF8FBE]
                                hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer
                            "
                        >
                            Upgrade Now
                        </a>
                    )}
                    {onRetry && !isRetrying && !isLimitOrUpgradeError && (
                        <button
                            onClick={onRetry}
                            className="
                                flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white
                                bg-[#FF2D87] hover:bg-[#FF4D9E] active:scale-[0.98] transition-all cursor-pointer
                            "
                        >
                            <RefreshCw className="w-3 h-3" />
                            Try Again
                        </button>
                    )}
                    <button
                        onClick={onDismiss}
                        className="
                            px-3 py-1.5 rounded-lg text-xs font-medium text-white/30
                            hover:text-white/60 hover:bg-white/[0.03] transition-all cursor-pointer
                        "
                    >
                        Dismiss
                    </button>
                </div>
            </div>
        </motion.div>
    );
};
