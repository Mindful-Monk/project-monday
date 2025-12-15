import React from 'react';
import { Wand2, Zap, Loader2, Sparkles, Sparkle } from 'lucide-react';

interface GenerateButtonProps {
    isLoading: boolean;
    isDisabled: boolean;
    creditCost: string;
    text?: string;
    isFree?: boolean;
}

export const GenerateButton: React.FC<GenerateButtonProps> = ({ isLoading, isDisabled, creditCost, text = 'Generate', isFree = false }) => {
    return (
        <button
            type="submit"
            disabled={isLoading || isDisabled}
            className={`
                group relative flex items-center justify-center gap-3 
                px-8 py-3.5 rounded-2xl font-bold text-lg text-white
                transition-all duration-500 ease-out
                w-full md:w-auto
                ${isLoading || isDisabled
                    ? 'bg-zinc-800 cursor-not-allowed opacity-50'
                    : 'bg-[#8B5CF6] hover:to-blue-500 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-[1.02] active:scale-[0.98]'
                }
            `}
        >
            {/* Background Shimmer Effect */}
            {!isLoading && !isDisabled && (
                <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
                </div>
            )}

            {/* Button Content */}
            <div className="relative flex items-center gap-3">
                {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <Wand2 className="w-5 h-5" />
                )}

                <span>{isLoading ? (text === 'Edit' ? 'Editing...' : 'Generating...') : text}</span>

                {/* Credit Cost Badge */}
                <div className={`
                    flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-sm font-mono tracking-tight
                    ${isLoading || isDisabled ? 'bg-white/5' : 'bg-black/10'}
                `}>
                    <Sparkle className="w-3.5 h-3.5 fill-current" />
                    {isFree ? "FREE" : creditCost}
                </div>
            </div>
        </button>
    );
};