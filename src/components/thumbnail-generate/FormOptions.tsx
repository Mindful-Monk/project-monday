// Reusable option components for the thumbnail generation form

import React from 'react';
import { Sparkles, Info, CheckCircle2, Circle, Zap, Gauge } from 'lucide-react';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

// ── Shared active chip class ──────────────────────────────────────────────────
export const activeChipCls = 'bg-[#FF2D87]/15 border-[#FF2D87]/60 text-[#FF4D9E] shadow-[0_0_10px_-4px_rgba(255,45,135,0.5)]';
export const inactiveChipCls = 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white hover:bg-white/[0.06] hover:border-white/20';

// ── StyleOption ───────────────────────────────────────────────────────────────
interface StyleOptionProps {
    img: string;
    label: string;
    isSelected: boolean;
    onClick: () => void;
}

export const StyleOption: React.FC<StyleOptionProps> = ({ img, label, isSelected, onClick }) => (
    <div
        className="relative flex flex-col items-center cursor-pointer transition-all duration-200 group"
        onClick={onClick}
    >
        <div
            className={`w-full rounded-xl overflow-hidden mb-2 transition-all duration-200 border-2 ${isSelected
                ? 'border-[#FF2D87] shadow-[0_0_14px_-4px_rgba(255,45,135,0.5)]'
                : 'border-transparent hover:border-white/20'
                }`}
        >
            <div className="relative overflow-hidden">
                <img
                    src={img}
                    height={720}
                    width={1080}
                    alt={label}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {isSelected && (
                    <div className="absolute inset-0 bg-[#FF2D87]/20 flex items-center justify-center">
                        <div className="bg-white/90 rounded-full p-1">
                            <Sparkles className="w-3.5 h-3.5 text-[#FF2D87]" />
                        </div>
                    </div>
                )}
            </div>
        </div>
        <span className={`text-xs font-medium transition-colors ${isSelected ? 'text-[#FF4D9E]' : 'text-zinc-400 group-hover:text-zinc-200'}`}>
            {label}
        </span>
    </div>
);

// ── AspectRatioOption ─────────────────────────────────────────────────────────
interface AspectRatioOptionProps {
    ratio: string;
    label: string;
    isSelected: boolean;
    onClick?: () => void;
}

export const AspectRatioOption: React.FC<AspectRatioOptionProps> = ({ ratio, label, isSelected, onClick }) => (
    <div
        className={`
            flex flex-col items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 border
            ${isSelected ? activeChipCls : inactiveChipCls}
        `}
        onClick={onClick}
    >
        {/* Shape preview */}
        <div className="flex items-center justify-center w-10 h-10">
            {ratio === '16:9' && <div className={`w-10 h-[22px] rounded-sm ${isSelected ? 'bg-[#FF2D87]' : 'bg-zinc-600'}`} />}
            {ratio === '1:1'  && <div className={`w-[26px] h-[26px] rounded-sm ${isSelected ? 'bg-[#FF2D87]' : 'bg-zinc-600'}`} />}
            {ratio === '9:16' && <div className={`w-[18px] h-8 rounded-sm ${isSelected ? 'bg-[#FF2D87]' : 'bg-zinc-600'}`} />}
        </div>
        <span className={`text-xs font-medium ${isSelected ? 'text-[#FF4D9E]' : 'text-zinc-400'}`}>{label}</span>
    </div>
);

// ── ModelVersionOption ────────────────────────────────────────────────────────
interface ModelVersionOptionProps {
    value: string;
    isSelected: boolean;
    onClick: () => void;
}

export const ModelVersionOption: React.FC<ModelVersionOptionProps> = ({ value, isSelected, onClick }) => {
    const getModelInfo = (v: string) => {
        switch (v) {
            case 'V2':      return { name: 'V2',      description: 'Budget-friendly. Ideal for testing ideas.',              icon: Zap,      badge: null,  accent: 'text-blue-400' };
            case 'V2_Fast': return { name: 'V2 Fast', description: 'Blazing fast generation with high quality.',             icon: Gauge,    badge: null,  accent: 'text-amber-400' };
            case 'V3':      return { name: 'V3',      description: 'Balanced quality with clean compositions.',              icon: Sparkles, badge: null,  accent: 'text-[#FF2D87]' };
            case 'V4':      return { name: 'V4',      description: 'Thinks before creating — web search & precision.',      icon: Sparkles, badge: 'New', accent: 'text-[#FF2D87]' };
            default:        return { name: 'Unknown', description: '',                                                       icon: Zap,      badge: null,  accent: 'text-zinc-400' };
        }
    };

    const info = getModelInfo(value);
    const Icon = info.icon;

    return (
        <div
            onClick={onClick}
            className={`
                group relative flex items-center gap-3 p-3.5 rounded-xl cursor-pointer border transition-all duration-200
                ${isSelected
                    ? 'border-[#FF2D87]/60 bg-[#FF2D87]/10 shadow-[0_0_16px_-6px_rgba(255,45,135,0.4)]'
                    : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10'
                }
            `}
        >
            <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#FF2D87]' : 'text-zinc-500 group-hover:text-zinc-300'}`} strokeWidth={1.75} />

            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${isSelected ? 'text-white' : 'text-zinc-300'}`}>{info.name}</span>
                    {info.badge && (
                        <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-widest bg-[#FF2D87]/20 text-[#FF4D9E] border border-[#FF2D87]/25">
                            {info.badge}
                        </span>
                    )}
                </div>
                <p className={`text-xs mt-0.5 ${isSelected ? 'text-[#FF4D9E]/70' : 'text-zinc-600 group-hover:text-zinc-500'}`}>
                    {info.description}
                </p>
            </div>

            <div className="shrink-0">
                {isSelected
                    ? <CheckCircle2 className="w-4 h-4 text-[#FF2D87]" />
                    : <Circle className="w-4 h-4 text-white/10 group-hover:text-white/25 transition-colors" />
                }
            </div>
        </div>
    );
};

// ── InfoTooltip ───────────────────────────────────────────────────────────────
interface InfoTooltipProps {
    content: React.ReactNode;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ content }) => (
    <TooltipProvider>
        <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
                <Info className="h-3.5 w-3.5 ml-1.5 inline-block cursor-help text-zinc-600 hover:text-zinc-400 transition-colors" strokeWidth={1.75} />
            </TooltipTrigger>
            <TooltipContent className="bg-[#1A1A1A] text-white border border-white/10 rounded-xl px-3 py-2 max-w-xs shadow-xl">
                <p className="text-xs leading-relaxed">{content}</p>
            </TooltipContent>
        </Tooltip>
    </TooltipProvider>
);