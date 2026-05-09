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
import { UpgradePopup } from '@/components/UpgradePopup';
import LockBadge from '@/app/customElements/LockBadge';

// --- 1. STYLE SECTION ---
interface StyleFieldSectionProps {
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}

export const StyleFieldSection: React.FC<StyleFieldSectionProps> = ({ form, userPlan }) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const isActive = form.watch("style") !== "auto";
    const isLocked = userPlan === 'Basic';

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        className={`
                        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 border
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
                    className="w-[90vw] md:w-[500px] z-50 p-0 bg-[#0F0F0F] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                    align="start"
                    sideOffset={8}
                >
                    <div className="p-4 border-b border-white/5 flex justify-between items-center">
                        <span className="text-xs font-mono text-gray-400 uppercase tracking-widest flex items-center">
                            Visual Style <LockBadge />
                        </span>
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
                                                onClick={() => {
                                                    if (isLocked) {
                                                        setShowUpgrade(true);
                                                        return;
                                                    }
                                                    field.onChange(style);
                                                }}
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

            <UpgradePopup
                isOpen={showUpgrade}
                onClose={() => setShowUpgrade(false)}
                title="Unlock Premium Styles"
                description={<>Get access to exclusive styles like <span className="text-purple-300">MrBeast</span>, <span className="text-purple-300">3D Pop</span>, and more with Pro.</>}
            />
        </>
    );
};

// --- 2. ASPECT RATIO SECTION ---
interface AspectRatioFieldSectionProps {
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}

export const AspectRatioFieldSection: React.FC<AspectRatioFieldSectionProps> = ({ form, userPlan }) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const isActive = form.watch("aspectRatio") !== "16:9";
    const isLocked = userPlan === 'Basic';

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        className={`
                        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 border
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
                    className="w-80 p-0 bg-[#0F0F0F] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                    align="start"
                    sideOffset={8}
                >
                    <div className="p-5">
                        <FormField
                            control={form.control}
                            name="aspectRatio"
                            render={({ field }) => (
                                <FormItem className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-mono text-gray-400 uppercase tracking-widest flex items-center">
                                            Dimensions <LockBadge />
                                        </span>
                                        <InfoTooltip content="16:9 (YouTube), 1:1 (Post), 9:16 (Shorts)" />
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        {[
                                            ["16:9", "Landscape"],
                                            ["1:1", "Square"],
                                            ["9:16", "Portrait"],
                                        ].map(([ratio, label]) => (
                                            <div key={ratio} onClick={() => {
                                                if (isLocked) {
                                                    setShowUpgrade(true);
                                                    return;
                                                }
                                                field.onChange(ratio);
                                            }}>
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
                    </div>
                </PopoverContent>
            </Popover>

            <UpgradePopup
                isOpen={showUpgrade}
                onClose={() => setShowUpgrade(false)}
                title="Unlock Aspect Ratios"
                description="Create content for Shorts, Instagram, and more with custom aspect ratios."
            />
        </>
    );
};

// --- 3. MODEL VERSION SECTION ---
interface ModelVersionFieldSectionProps {
    form: UseFormReturn<FormData>;
    onModelVersionChange?: (version: string) => void;
    userPlan?: string | null;
}

export const ModelVersionFieldSection: React.FC<ModelVersionFieldSectionProps> = ({ form, onModelVersionChange, userPlan }) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const [showLegacy, setShowLegacy] = React.useState(false);
    const currentModel = form.watch("modelVersion");
    const label = currentModel === "V2_Fast" ? "V2 Fast" : currentModel;
    const isActive = currentModel !== "V4";
    const isLocked = userPlan === 'Basic';

    const handleSelect = (field: any, value: string) => {
        if (isLocked) { setShowUpgrade(true); return; }
        field.onChange(value);
        onModelVersionChange?.(value);
    };

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        className={`
                        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 border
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
                        <span className="text-xs font-mono text-gray-400 uppercase tracking-widest flex items-center">
                            AI Model <LockBadge />
                        </span>
                    </div>

                    <div className="p-2">
                        <FormField
                            control={form.control}
                            name="modelVersion"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="space-y-1">
                                        {/* ── V4 always visible ── */}
                                        <div onClick={() => handleSelect(field, "V4")}>
                                            <ModelVersionOption
                                                value="V4"
                                                isSelected={field.value === "V4"}
                                                onClick={() => { }}
                                            />
                                        </div>

                                        {/* ── Legacy toggle ── */}
                                        <button
                                            type="button"
                                            onClick={() => setShowLegacy(v => !v)}
                                            className="w-full flex items-center justify-center gap-1.5 py-2 text-[11px] text-white/30 hover:text-white/50 transition-colors"
                                        >
                                            <span>{showLegacy ? "Hide older models" : "Show older models"}</span>
                                            <svg
                                                className={`w-3 h-3 transition-transform duration-200 ${showLegacy ? "rotate-180" : ""}`}
                                                viewBox="0 0 12 12" fill="none"
                                            >
                                                <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </button>

                                        {/* ── Legacy models (collapsible) ── */}
                                        {showLegacy && (
                                            <div className="space-y-1 pt-1 border-t border-white/5">
                                                {(["V3", "V2", "V2_Fast"] as const).map((v) => (
                                                    <div key={v} onClick={() => handleSelect(field, v)}>
                                                        <ModelVersionOption
                                                            value={v}
                                                            isSelected={field.value === v}
                                                            onClick={() => { }}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </PopoverContent>
            </Popover>

            <UpgradePopup
                isOpen={showUpgrade}
                onClose={() => setShowUpgrade(false)}
                title="Unlock Advanced Models"
                description="Get access to our latest and fastest AI models for superior generation quality."
            />
        </>
    );
};

// --- 4. CUSTOM INSTRUCTIONS SECTION ---
interface CustomInstructionsFieldSectionProps {
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}

export const CustomInstructionsFieldSection: React.FC<CustomInstructionsFieldSectionProps> = ({ form, userPlan }) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const isActive = form.watch("customInstructions") !== "";
    // Lock for Basic AND Plus users (Only Pro allowed)
    const isLocked = userPlan === 'Basic' || userPlan === 'Plus';

    // Reset view when closed
    const onOpenChange = (open: boolean) => {
        if (!open) setTimeout(() => setShowUpgrade(false), 200);
    }

    return (
        <>
            <Popover onOpenChange={onOpenChange}>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        className={`
                        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 border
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
                    className="w-[90vw] md:w-96 p-0 bg-[#0F0F0F] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                    align="end"
                    sideOffset={8}
                >
                    <div className="p-5">
                        <FormField
                            control={form.control}
                            name="customInstructions"
                            render={({ field }) => (
                                <FormItem className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-mono text-gray-400 uppercase tracking-widest flex items-center">
                                            Advanced Instructions <LockBadge />
                                        </span>
                                        <InfoTooltip content="Specific details like 'make background green' or 'add glowing effects'." />
                                    </div>

                                    <FormControl>
                                        <div
                                            onClick={() => {
                                                if (isLocked) {
                                                    setShowUpgrade(true);
                                                }
                                            }}
                                        >
                                            <Textarea
                                                className="
                                        min-h-[120px] resize-none rounded-lg 
                                        bg-zinc-900 border-white/10 text-white placeholder:text-zinc-600
                                        focus-visible:ring-1 focus-visible:ring-purple-500/50 focus-visible:border-purple-500/50
                                        text-sm p-3 leading-relaxed
                                    "
                                                placeholder="Describe specific lighting, composition, or details..."
                                                {...field}
                                                readOnly={isLocked}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </PopoverContent>
            </Popover>

            <UpgradePopup
                isOpen={showUpgrade}
                onClose={() => setShowUpgrade(false)}
                title="Unlock Custom Instructions"
                description={userPlan === 'Basic'
                    ? "Detailed prompt engineering is available on Plus and Pro plans."
                    : "Detailed prompt engineering is exclusive to the Pro plan."
                }
            />
        </>
    );
};