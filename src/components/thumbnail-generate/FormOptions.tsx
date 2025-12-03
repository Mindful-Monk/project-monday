// Reusable option components for the thumbnail generation form

import React from 'react';
import Image from 'next/image';
import { Sparkles, Info } from 'lucide-react';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface TextOptionProps {
    label: string;
    isSelected: boolean;
    onClick: () => void;
}

export const TextOption: React.FC<TextOptionProps> = ({ label, isSelected, onClick }) => {
    return (
        <div
            className={`flex items-center justify-center md:p-3 md:text-base text-sm py-2 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 ${isSelected
                ? 'bg-blue-600 text-white shadow-lg'
                : 'dark:bg-gray-800/60 bg-gray-100 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700/80'
                }`}
            onClick={onClick}
        >
            <div className="text-sm font-medium">{label}</div>
        </div>
    );
};

interface StyleOptionProps {
    img: string;
    label: string;
    isSelected: boolean;
    onClick: () => void;
}

export const StyleOption: React.FC<StyleOptionProps> = ({ img, label, isSelected, onClick }) => {
    return (
        <div
            className="relative flex flex-col m-1 items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 group"
            onClick={onClick}
        >
            <div
                className={`w-32 h-fit rounded-xl overflow-hidden mb-3 transition-all duration-300 ${isSelected
                    ? 'ring-2 ring-blue-500 shadow-xl shadow-blue-500/30'
                    : 'hover:ring-2 hover:ring-gray-400 hover:shadow-lg'
                    }`}
            >
                <div className="w-full h-full dark:bg-gray-800 bg-gray-100 relative overflow-hidden">
                    <img src={img} height={720} width={1080} alt="" className="transition-transform duration-300 group-hover:scale-110" />
                    {isSelected && (
                        <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                            <div className="bg-white rounded-full p-1">
                                <Sparkles className="w-4 h-4 text-blue-500" />
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <div className={`text-sm font-medium transition-colors ${isSelected ? 'text-blue-400' : 'text-gray-600 dark:text-gray-300'}`}>
                {label}
            </div>
        </div>
    );
};

interface PersonOptionProps {
    label: string;
    isSelected: boolean;
    onClick: () => void;
}

export const PersonOption: React.FC<PersonOptionProps> = ({ label, isSelected, onClick }) => {
    return (
        <div
            className={`flex items-center justify-center md:p-3 p-2 md:text-base text-sm rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 ${isSelected
                ? 'bg-blue-600 text-white shadow-lg'
                : 'dark:bg-gray-800/60 bg-gray-100 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700/80'
                }`}
            onClick={onClick}
        >
            <div className="text-sm font-medium">{label}</div>
        </div>
    );
};

interface AspectRatioOptionProps {
    ratio: string;
    label: string;
    isSelected: boolean;
    onClick?: () => void;
}

export const AspectRatioOption: React.FC<AspectRatioOptionProps> = ({ ratio, label, isSelected, onClick }) => (
    <div
        className={`flex flex-col items-center gap-3 cursor-pointer transition-all duration-300 hover:scale-110 ${isSelected ? "opacity-100" : "opacity-60 hover:opacity-90"
            }`}
        onClick={onClick}
    >
        <div
            className={`border-2 transition-all duration-300 rounded-lg p-2 ${isSelected
                ? "border-blue-500 bg-blue-500/20 shadow-lg shadow-blue-500/30"
                : "dark:border-gray-500 border-gray-300 hover:border-gray-400 dark:hover:border-gray-400"
                }`}
        >
            {ratio === "9:16" && (
                <div className={`w-4 h-6 rounded-sm ${isSelected ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
            )}
            {ratio === "1:1" && (
                <div className={`w-5 h-5 rounded-sm ${isSelected ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
            )}
            {ratio === "16:9" && (
                <div className={`w-6 h-4 rounded-sm ${isSelected ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
            )}
        </div>
        <span className={`text-sm font-medium transition-colors ${isSelected ? 'text-blue-400' : 'dark:text-gray-300 text-gray-600'
            }`}>
            {label}
        </span>
    </div>
);

interface ModelVersionOptionProps {
    value: string;
    isSelected: boolean;
    onClick: () => void;
}

export const ModelVersionOption: React.FC<ModelVersionOptionProps> = ({ value, isSelected, onClick }) => {
    const getModelInfo = (version: string) => {
        if (version === "V2") {
            return {
                name: "V2", // Or "V2 Economy"
                // OLD: "Slow and Affordable Model"
                // NEW: Focus on value, not the lack of speed.
                description: "Standard generation. Most affordable option.",
                badge: null
            };
        } else if (version === "V2_Fast") {
            return {
                name: "V2 Fast",
                // OLD: "Faster generation with 4K quality."
                // NEW: Stronger punch.
                description: "High-speed generation with 4K quality.",
                badge: null
            };
        } else if (version === "V3") {
            return {
                name: "V3",
                // Keep this, it's great.
                description: "Our most advanced model. Best for viral thumbnails.",
                badge: 'Beta'
            };
        }
        return {
            name: "Unknown",
            description: "",
            badge: null
        };
    };

    const modelInfo = getModelInfo(value);

    return (
        <div
            className={`relative flex items-center justify-between w-full cursor-pointer transition-all duration-200 py-3 px-4 rounded-lg group ${isSelected
                ? "bg-blue-50 dark:bg-blue-900/20"
                : "hover:bg-gray-50 dark:hover:bg-gray-800/50"
                }`}
            onClick={onClick}
        >
            <div className="flex flex-col flex-1">
                <div className="flex items-center gap-2">
                    <span className={`font-semibold text-base ${isSelected ? "text-blue-600 dark:text-blue-400" : "text-gray-900 dark:text-gray-100"}`}>
                        {modelInfo.name}
                    </span>
                    {modelInfo.badge && (
                        <span className="text-xs bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent font-medium">
                            {modelInfo.badge}
                        </span>
                    )}
                </div>
                <p className={`text-sm mt-1 ${isSelected ? "text-blue-600/80 dark:text-blue-400/80" : "text-gray-600 dark:text-gray-400"}`}>
                    {modelInfo.description}
                </p>
            </div>
            {isSelected && (
                <div className="flex items-center">
                    <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                    </div>
                </div>
            )}
        </div>
    );
};

interface InfoTooltipProps {
    content: React.ReactNode;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ content }) => (
    <TooltipProvider>
        <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
                <Info className="h-4 w-4 ml-2 inline-block cursor-help text-zinc-400 hover:text-zinc-300" />
            </TooltipTrigger>
            <TooltipContent className="bg-zinc-800 text-white border-zinc-700 p-3 max-w-xs">
                <div className="text-sm">{content}</div>
            </TooltipContent>
        </Tooltip>
    </TooltipProvider>
);
