import React from 'react';
import { ArrowUp, Loader2, Sparkles } from 'lucide-react';

export interface GenerateButtonProps {
    isLoading: boolean;
    isDisabled: boolean;
    creditCost: string;
    text?: string;
}

export const GenerateButton: React.FC<GenerateButtonProps> = ({ isLoading, isDisabled, creditCost }) => {
    return (
        <>
            {/* Mobile: full-width bar */}
            <button
                type="submit"
                disabled={isLoading || isDisabled}
                className={`
                    md:hidden w-full flex items-center justify-center gap-2
                    py-2.5 rounded-xl text-sm font-semibold
                    transition-all duration-200 ease-out
                    ${isLoading || isDisabled
                        ? 'bg-zinc-800 cursor-not-allowed opacity-40 text-white/50'
                        : 'bg-[#FF2D87] hover:bg-[#FF4D9E] text-white shadow-lg shadow-[#FF2D87]/25 active:scale-[0.98]'
                    }
                `}
            >
                {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />
                ) : (
                    <>
                        Generate
                        <span className="text-white/50 text-xs font-normal">·</span>
                        {/* <span className="flex items-center gap-1 text-xs font-medium text-white/60">
                            <Sparkles className="w-3 h-3" />
                            {creditCost}
                        </span> */}
                    </>
                )}
            </button>

            {/* Desktop: compact icon circle */}
            <button
                type="submit"
                disabled={isLoading || isDisabled}
                className={`
                    hidden md:flex items-center justify-center
                    w-10 h-10 rounded-xl
                    transition-all duration-200 ease-out
                    ${isLoading || isDisabled
                        ? 'bg-zinc-800 cursor-not-allowed opacity-40'
                        : 'bg-[#FF2D87] hover:bg-[#FF4D9E] shadow-lg shadow-[#FF2D87]/30 hover:shadow-[#FF2D87]/50 hover:scale-105 active:scale-95'
                    }
                `}
                title="Generate thumbnail"
            >
                {isLoading ? (
                    <Loader2 className="w-[18px] h-[18px] text-white animate-spin" strokeWidth={2.5} />
                ) : (
                    <ArrowUp className="w-[18px] h-[18px] text-white" strokeWidth={2.5} />
                )}
            </button>
        </>
    );
};