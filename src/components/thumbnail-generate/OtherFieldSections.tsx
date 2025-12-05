import React from 'react';
import { Palette, LayoutTemplate, Settings2, Zap } from 'lucide-react';
import { UseFormReturn } from 'react-hook-form';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form";
import { Textarea } from '@/components/ui/textarea';
import { FormData } from '@/lib/api/thumbnailGenerateApi';
import { StyleOption, AspectRatioOption, ModelVersionOption, InfoTooltip } from './FormOptions';

// --- 1. STYLE SECTION ---
interface StyleFieldSectionProps {
    form: UseFormReturn<FormData>;
}

export const StyleFieldSection: React.FC<StyleFieldSectionProps> = ({ form }) => {
    const isActive = form.watch("style") !== "auto";

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    className={`
                        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all data-[state=open]:bg-zinc-800 data-[state=open]:text-white data-[state=open]:border-[#8B5CF6] duration-200 border
                        ${isActive
                            ? 'bg-zinc-800 text-white border-[#8B5CF6] shadow-[0_0_10px_-3px_rgba(168,85,247,0.3)]'
                            : 'bg-zinc-900 border-white/10 text-gray-400 hover:text-white hover:bg-zinc-800 hover:border-[#8B5CF6]'
                        }
                    `}
                >
                    <Palette className="w-4 h-4" />
                    <span>Style</span>

                </button>
            </PopoverTrigger>

            <PopoverContent
                className="w-[90vw] md:w-[500px] p-0 bg-[#0F0F0F] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                align="start"
                sideOffset={8}
            >
                <div className="p-4 border-b border-white/5 flex justify-between items-center">
                    <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">Visual Style</span>
                    <InfoTooltip content="Select a predefined aesthetic for your thumbnail." />
                </div>

                <div className="p-2 max-h-[60vh] overflow-y-auto custom-scrollbar">
                    <FormField
                        control={form.control}
                        name="style"
                        render={({ field }) => (
                            <FormItem>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2">
                                    {[
                                        ["auto", "Auto", "/style/auto.webp"],
                                        ["mrbeast", "MrBeast", "/style/mrbeast.webp"],
                                        ["3DPop-Out", "3D Pop", "/style/3DPop-Out.webp"],
                                        ["reactionFace", "Reaction", "/style/reactionFace.webp"],
                                        ["neonGlow", "Neon", "/style/neonGlow.webp"],
                                        ["minimalistClean", "Minimal", "/style/minimalistClean.webp"],
                                        ["textFocused", "Text Hvy", "/style/textFocused.webp"],
                                        ["animatedConcept", "Anime", "/style/animatedConcept.webp"],
                                        ["darkContrast", "Dark", "/style/darkContrast.webp"],
                                    ].map(([style, label, img]) => (
                                        <StyleOption
                                            key={style}
                                            label={label}
                                            img={img}
                                            isSelected={field.value === style}
                                            onClick={() => field.onChange(style)}
                                        />
                                    ))}
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            </PopoverContent>
        </Popover>
    );
};

// --- 2. ASPECT RATIO SECTION ---
interface AspectRatioFieldSectionProps {
    form: UseFormReturn<FormData>;
}

export const AspectRatioFieldSection: React.FC<AspectRatioFieldSectionProps> = ({ form }) => {
    const isActive = form.watch("aspectRatio") !== "16:9";

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    className={`
                        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all data-[state=open]:bg-zinc-800 data-[state=open]:text-white data-[state=open]:border-[#8B5CF6] duration-200 border
                        ${isActive
                            ? 'bg-zinc-800 text-white border-[#8B5CF6] shadow-[0_0_10px_-3px_rgba(168,85,247,0.3)]'
                            : 'bg-zinc-900 border-white/10 text-gray-400 hover:text-white hover:bg-zinc-800 hover:border-[#8B5CF6]'
                        }
                    `}
                >
                    <LayoutTemplate className="w-4 h-4" />
                    <span>{form.watch("aspectRatio") || "16:9"}</span>
                </button>
            </PopoverTrigger>

            <PopoverContent
                className="w-80 p-5 bg-[#0F0F0F] border border-white/10 rounded-xl shadow-2xl"
                align="start"
                sideOffset={8}
            >
                <FormField
                    control={form.control}
                    name="aspectRatio"
                    render={({ field }) => (
                        <FormItem className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">Dimensions</span>
                                <InfoTooltip content="16:9 (YouTube), 1:1 (Post), 9:16 (Shorts)" />
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    ["16:9", "Landscape"],
                                    ["1:1", "Square"],
                                    ["9:16", "Portrait"],
                                ].map(([ratio, label]) => (
                                    <div key={ratio} onClick={() => field.onChange(ratio)}>
                                        <AspectRatioOption
                                            ratio={ratio}
                                            label={ratio}
                                            isSelected={field.value === ratio}
                                        />
                                    </div>
                                ))}
                            </div>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </PopoverContent>
        </Popover>
    );
};

// --- 3. MODEL VERSION SECTION ---
interface ModelVersionFieldSectionProps {
    form: UseFormReturn<FormData>;
    onModelVersionChange?: (version: string) => void;
}

export const ModelVersionFieldSection: React.FC<ModelVersionFieldSectionProps> = ({ form, onModelVersionChange }) => {
    const currentModel = form.watch("modelVersion");
    const label = currentModel === "V2_Fast" ? "V2 Fast" : currentModel;
    const isActive = currentModel !== "V3";

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    className={`
                        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all data-[state=open]:bg-zinc-800 data-[state=open]:text-white data-[state=open]:border-[#8B5CF6] duration-200 border
                        ${isActive
                            ? 'bg-zinc-800 text-white border-[#8B5CF6]'
                            : 'bg-zinc-900 border-white/10 text-gray-400 hover:text-white hover:bg-zinc-800 hover:border-[#8B5CF6]'
                        }
                    `}
                >
                    <Zap className="w-4 h-4" />
                    <span>{label}</span>
                </button>
            </PopoverTrigger>

            <PopoverContent
                className="w-80 p-0 bg-[#0F0F0F] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                align="start"
                sideOffset={8}
            >
                <div className="p-4 border-b border-white/5">
                    <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">AI Model</span>
                </div>

                <div className="p-2">
                    <FormField
                        control={form.control}
                        name="modelVersion"
                        render={({ field }) => (
                            <FormItem>
                                <div className="space-y-1">
                                    {[
                                        ["V3", "v3"],
                                        ["V2", "v2"],
                                        ["V2_Fast", "v2 Fast"],
                                    ].map(([value, label]) => (
                                        <div key={value} onClick={() => {
                                            field.onChange(value);
                                            onModelVersionChange?.(value);
                                        }}>
                                            <ModelVersionOption
                                                value={value}
                                                isSelected={field.value === value}
                                                onClick={() => { }}
                                            />
                                        </div>
                                    ))}
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            </PopoverContent>
        </Popover>
    );
};

// --- 4. CUSTOM INSTRUCTIONS SECTION ---
interface CustomInstructionsFieldSectionProps {
    form: UseFormReturn<FormData>;
}

export const CustomInstructionsFieldSection: React.FC<CustomInstructionsFieldSectionProps> = ({ form }) => {
    const isActive = form.watch("customInstructions") !== "";

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    className={`
                        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all data-[state=open]:bg-zinc-800 data-[state=open]:text-white data-[state=open]:border-[#8B5CF6] duration-200 border
                        ${isActive
                            ? 'bg-zinc-800 text-white border-[#8B5CF6] shadow-[0_0_10px_-3px_rgba(168,85,247,0.3)]'
                            : 'bg-zinc-900 border-white/10 text-gray-400 hover:text-white hover:bg-zinc-800 hover:border-[#8B5CF6]'
                        }
                    `}
                >
                    <Settings2 className="w-4 h-4" />
                </button>
            </PopoverTrigger>

            <PopoverContent
                className="w-[90vw] md:w-96 p-5 bg-[#0F0F0F] border border-white/10 rounded-xl shadow-2xl"
                align="end"
                sideOffset={8}
            >
                <FormField
                    control={form.control}
                    name="customInstructions"
                    render={({ field }) => (
                        <FormItem className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">Advanced Instructions</span>
                                <InfoTooltip content="Specific details like 'make background green' or 'add glowing effects'." />
                            </div>

                            <FormControl>
                                <Textarea
                                    className="
                                        min-h-[120px] resize-none rounded-lg 
                                        bg-zinc-900 border-white/10 text-white placeholder:text-zinc-600
                                        focus-visible:ring-1 focus-visible:ring-purple-500/50 focus-visible:border-purple-500/50
                                        text-sm p-3 leading-relaxed
                                    "
                                    placeholder="Describe specific lighting, composition, or details..."
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </PopoverContent>
        </Popover>
    );
};