// Reusable option components for the thumbnail generation form

import React from 'react';
import Image from 'next/image';
import { Sparkles, Info, CheckCircle2, Circle, Zap, Gauge } from 'lucide-react';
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
            className={`flex items-center justify-center md:p-3 md:text-base text-sm py-2 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 border ${isSelected
                ? 'bg-[#26154c] border-[#8B5CF6] text-purple-200 shadow-lg'
                : 'dark:bg-gray-800/60 bg-gray-100 border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700/80'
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
                    ? 'ring-2 ring-[#8B5CF6] shadow-xl shadow-purple-500/30'
                    : 'hover:ring-2 hover:ring-gray-400 hover:shadow-lg'
                    }`}
            >
                <div className="w-full h-full dark:bg-gray-800 bg-gray-100 relative overflow-hidden">
                    <img src={img} height={720} width={1080} alt="" className="transition-transform duration-300 group-hover:scale-110" />
                    {isSelected && (
                        <div className="absolute inset-0 bg-purple-500/20 flex items-center justify-center">
                            <div className="bg-white rounded-full p-1">
                                <Sparkles className="w-4 h-4 text-purple-500" />
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <div className={`text-sm font-medium transition-colors ${isSelected ? 'text-purple-200' : 'text-gray-600 dark:text-gray-300'}`}>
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
            className={`flex items-center justify-center md:p-3 p-2 md:text-base text-sm rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 border ${isSelected
                ? 'bg-[#26154c] border-[#8B5CF6] text-purple-200 shadow-lg'
                : 'dark:bg-gray-800/60 bg-gray-100 border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700/80'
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
                ? "border-[#8B5CF6] bg-[#26154c] shadow-lg shadow-purple-500/30"
                : "dark:border-gray-500 border-gray-300 hover:border-gray-400 dark:hover:border-gray-400"
                }`}
        >
            {ratio === "9:16" && (
                <div className={`w-4 h-6 rounded-sm ${isSelected ? 'bg-purple-500' : 'bg-gray-400'}`}></div>
            )}
            {ratio === "1:1" && (
                <div className={`w-5 h-5 rounded-sm ${isSelected ? 'bg-purple-500' : 'bg-gray-400'}`}></div>
            )}
            {ratio === "16:9" && (
                <div className={`w-6 h-4 rounded-sm ${isSelected ? 'bg-purple-500' : 'bg-gray-400'}`}></div>
            )}
        </div>
        <span className={`text-sm font-medium transition-colors ${isSelected ? 'text-purple-200' : 'dark:text-gray-300 text-gray-600'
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

    // Configuration for each model to keep the JSX clean
    const getModelInfo = (version: string) => {
        switch (version) {
            case "V2":
                return {
                    name: "V2",
                    description: "Budget-friendly. Ideal for testing ideas",
                    icon: Zap,
                    colorClass: "text-blue-400",
                    bgGradient: "from-blue-500/20 to-blue-600/5",
                    badge: null
                };
            case "V2_Fast":
                return {
                    name: "V2 Fast",
                    description: "Blazing fast generation with high quality",
                    icon: Gauge,
                    colorClass: "text-amber-400",
                    bgGradient: "from-amber-500/20 to-orange-600/5",
                    badge: null
                };
            case "V3":
                return {
                    name: "V3",
                    description: "Balanced quality with clean compositions",
                    icon: Sparkles,
                    colorClass: "text-purple-400",
                    bgGradient: "from-purple-500/20 to-pink-600/5",
                    badge: null
                };
            case "V4":
                return {
                    name: "V4",
                    description: "Thinks before creating — web search, reasoning & precision",
                    icon: Sparkles,
                    colorClass: "text-purple-400",
                    bgGradient: "from-purple-500/20 to-pink-600/5",
                    badge: "New"
                };
            default:
                return {
                    name: "Unknown",
                    description: "",
                    icon: Zap,
                    colorClass: "text-gray-400",
                    bgGradient: "",
                    badge: null
                };
        }
    };

    const info = getModelInfo(value);
    const Icon = info.icon;

    return (
        <div
            onClick={onClick}
            className={`
                group relative flex items-start gap-4 p-4 rounded-xl cursor-pointer border-2 transition-all duration-300 ease-out
                ${isSelected
                    ? `border-purple-500 bg-gradient-to-br ${info.bgGradient} shadow-[0_0_20px_rgba(168,85,247,0.15)]`
                    : "border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10"
                }
            `}
        >

            {/* 2. Content */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                    <span className={`text-base font-bold tracking-tight ${isSelected ? "text-white" : "text-slate-300"}`}>
                        {info.name}
                    </span>

                    {/* Badge Logic */}
                    {info.badge && (
                        <span className={`
                            px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border
                            ${info.badge === 'Best'
                                ? 'bg-purple-500/20 border-purple-500/30 text-purple-200 shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                                : 'bg-amber-500/10 border-amber-500/20 text-amber-200'
                            }
                        `}>
                            {info.badge}
                        </span>
                    )}
                </div>

                <p className={`text-xs leading-relaxed ${isSelected ? "text-purple-100/80" : "text-slate-500 group-hover:text-slate-400"}`}>
                    {info.description}
                </p>
            </div>

            {/* 3. Selection Radio/Check */}
            <div className="shrink-0 mt-1">
                {isSelected ? (
                    <CheckCircle2 className="w-5 h-5 text-purple-400 drop-shadow-[0_0_8px_rgba(192,132,252,0.5)] transition-all duration-300 scale-100 opacity-100" />
                ) : (
                    <Circle className="w-5 h-5 text-white/10 group-hover:text-white/30 transition-colors" />
                )}
            </div>

            {/* Optional: Subtle Active Border Glow overlay */}
            {isSelected && (
                <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 pointer-events-none" />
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