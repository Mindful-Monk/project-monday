// Generate button component for thumbnail generation

import React from 'react';
import { Wand2, Sparkles } from 'lucide-react';

interface GenerateButtonProps {
    isLoading: boolean;
    isDisabled: boolean;
    creditCost: string;
}

export const GenerateButton: React.FC<GenerateButtonProps> = ({ isLoading, isDisabled, creditCost }) => {
    return (
        <button
            disabled={isLoading || isDisabled}
            className={`group relative overflow-hidden text-white font-semibold w-full md:w-fit mt-3 md:mt-0 text-lg px-8 py-4 rounded-2xl transition-all duration-300 ${isLoading || isDisabled
                    ? 'opacity-50 cursor-not-allowed bg-gray-500 dark:bg-gray-700'
                    : 'bg-blue-600 hover:bg-blue-700 shadow-xl hover:shadow-2xl hover:shadow-purple-500/25 hover:scale-[1.02] active:scale-[0.98]'
                }`}
            type="submit"
        >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            <span className='flex justify-center items-center gap-3'>
                <Wand2 className="w-5 h-5" />
                Generate
                <span className='flex gap-1 items-center opacity-90 bg-white/20 text-sm rounded-lg px-2 py-1'>
                    <Sparkles className="w-4 h-4" />
                    {creditCost}
                </span>
            </span>
        </button>
    );
};
