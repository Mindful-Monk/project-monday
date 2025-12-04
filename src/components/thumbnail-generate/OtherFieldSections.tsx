// Style, AspectRatio, ModelVersion, and CustomInstructions field sections

import React from 'react';
import { Palette, Crop, Settings } from 'lucide-react';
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
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Textarea } from '@/components/ui/textarea';
import { FormData } from '@/lib/api/thumbnailGenerateApi';
import { StyleOption, AspectRatioOption, ModelVersionOption, InfoTooltip } from './FormOptions';

interface StyleFieldSectionProps {
    form: UseFormReturn<FormData>;
}

export const StyleFieldSection: React.FC<StyleFieldSectionProps> = ({ form }) => {
    return (
        <Popover>
            <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                    <Palette className="w-4 h-4" />
                    <span className='hidden sm:block'>Style</span>
                    {(form.watch("style") !== "auto") && (
                        <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                    )}
                </div>
            </PopoverTrigger>
            <PopoverContent className='md:w-[600px] w-96 p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl max-h-[80vh] md:overflow-y-auto overflow-y-scroll'>
                <FormField
                    control={form.control}
                    name="style"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                                <Palette className="w-4 h-4" />
                                Choose Style
                                <InfoTooltip content="Click a style tile below to apply it to your thumbnail" />
                            </FormLabel>
                            <div className="grid md:grid-cols-3 grid-cols-2 gap-4">
                                {[
                                    ["auto", "Auto", "/style/auto.webp"],
                                    ["textFocused", "Text Focused", "/style/textFocused.webp"],
                                    ["reactionFace", "Reaction Face", "/style/reactionFace.webp"],
                                    ["redArrows", "Red Arrows", "/style/redArrows.webp"],
                                    ["beforeAfter", "Before & After", "/style/beforeAfter.webp"],
                                    ["neonGlow", "Neon Glow", "/style/neonGlow.webp"],
                                    ["darkContrast", "Dark Contrast", "/style/darkContrast.webp"],
                                    ["numberedList", "Numbered List", "/style/numberedList.webp"],
                                    ["3DPop-Out", "3D Pop-Out", "/style/3DPop-Out.webp"],
                                    ["minimalistClean", "Minimalist Clean", "/style/minimalistClean.webp"],
                                    ["animatedConcept", "Animated Concept", "/style/animatedConcept.webp"],
                                    ["mrbeast", "MrBeast", "/style/mrbeast.webp"],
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
            </PopoverContent>
        </Popover>
    );
};

interface AspectRatioFieldSectionProps {
    form: UseFormReturn<FormData>;
}

export const AspectRatioFieldSection: React.FC<AspectRatioFieldSectionProps> = ({ form }) => {
    return (
        <Popover>
            <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                    <Crop className="w-4 h-4" />
                    <span className='hidden sm:block'>{form.watch("aspectRatio") || "16:9"}</span>
                    {(form.watch("aspectRatio") !== "16:9") && (
                        <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                    )}
                </div>
            </PopoverTrigger>
            <PopoverContent className='w-[300px] p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                <FormField
                    control={form.control}
                    name="aspectRatio"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                                <Crop className="w-4 h-4" />
                                Aspect Ratio
                                <InfoTooltip content="Click 16:9 for YouTube, 1:1 for Instagram post, 9:16 for reels or tiktok." />
                            </FormLabel>
                            <div className="flex justify-center gap-8">
                                {[
                                    ["16:9", "16:9"],
                                    ["1:1", "1:1"],
                                    ["9:16", "9:16"],
                                ].map(([ratio, label]) => (
                                    <div key={ratio} onClick={() => field.onChange(ratio)}>
                                        <AspectRatioOption
                                            ratio={ratio}
                                            label={label}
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

interface ModelVersionFieldSectionProps {
    form: UseFormReturn<FormData>;
    onModelVersionChange?: (version: string) => void;
}

export const ModelVersionFieldSection: React.FC<ModelVersionFieldSectionProps> = ({ form, onModelVersionChange }) => {
    return (
        <Popover>
            <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                    <span>{form.watch("modelVersion") === "V2_Fast" ? "V2 Fast" : form.watch("modelVersion")}</span>
                    {form.watch("modelVersion") === "V3" && (
                        <span className="text-xs bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent font-medium">
                            Beta
                        </span>
                    )}
                    {(form.watch("modelVersion") !== "V3") && (
                        <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                    )}
                </div>
            </PopoverTrigger>
            <PopoverContent className='w-[320px] p-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                <FormField
                    control={form.control}
                    name="modelVersion"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-base font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                Model Version
                                <InfoTooltip content="Choose which model version to use for thumbnail generation." />
                            </FormLabel>
                            <div className="space-y-1">
                                {[
                                    ["V3", "v3"],
                                    ["V2", "v2"],
                                    ["V2_Fast", "v2 Fast"],
                                    // ["V1", "v1"],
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
            </PopoverContent>
        </Popover>
    );
};

interface CustomInstructionsFieldSectionProps {
    form: UseFormReturn<FormData>;
}

export const CustomInstructionsFieldSection: React.FC<CustomInstructionsFieldSectionProps> = ({ form }) => {
    return (
        <Popover>
            <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 p-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                    <Settings className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    {(form.watch("customInstructions") !== "") && (
                        <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                    )}
                </div>
            </PopoverTrigger>
            <PopoverContent className='w-[400px] p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                <FormField
                    control={form.control}
                    name="customInstructions"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <Settings className="w-4 h-4" />
                                Custom Instructions
                                <InfoTooltip content="Provide any extra details or specific requirements." />
                            </FormLabel>
                            <FormControl>
                                <Textarea
                                    className="mt-3 min-h-[100px] resize-none rounded-xl border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:border-blue-400 focus:ring-blue-400"
                                    placeholder="Add specific details like 'make background green' or 'add glowing effects'..."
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