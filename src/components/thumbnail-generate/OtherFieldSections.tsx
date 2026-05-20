import React from 'react';
import { Palette, Settings2, Lock, ChevronDown, LayoutTemplate, MessageSquare } from 'lucide-react';
import Image from 'next/image';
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
import { InfoTooltip } from './FormOptions';
import { UpgradePopup } from '@/components/UpgradePopup';

// ─── Shared primitives ─────────────────────────────────────────────────────────

const Chip = ({
    icon: Icon,
    label,
    active,
    title,
    ...props
}: {
    icon: React.FC<{ className?: string; strokeWidth?: number }>
    label: string
    active: boolean
    title?: string
} & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button
        type="button"
        title={title}
        className={`
      inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl
      text-xs font-medium border transition-all duration-200
      data-[state=open]:bg-[#FF2D87]/10
      data-[state=open]:border-[#FF2D87]/30
      data-[state=open]:text-[#FF2D87]
      ${active
                ? 'bg-[#FF2D87]/10 border-[#FF2D87]/25 text-[#FF2D87]'
                : 'bg-white/[0.04] border-white/[0.08] text-white/50 hover:bg-white/[0.07] hover:text-white/70'
            }
    `}
        {...props}
    >
        <Icon className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={2} />
        {label && <span>{label}</span>}
        {active && <span className="w-1.5 h-1.5 rounded-full bg-[#FF2D87] flex-shrink-0" />}
    </button>
);

const PopoverHeader = ({
    label,
    tooltip,
    locked,
    plan,
}: {
    label: string
    tooltip?: string
    locked?: boolean
    plan?: string
}) => (
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.05]">
        <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white/70">{label}</span>
            {locked && (
                <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#FF2D87]/10 border border-[#FF2D87]/20">
                    <Lock className="w-2.5 h-2.5 text-[#FF2D87]" />
                    <span className="text-[10px] text-[#FF2D87] font-medium">{plan ?? 'Pro'}</span>
                </div>
            )}
        </div>
        {tooltip && <InfoTooltip content={tooltip} />}
    </div>
);

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
    <p className="text-[10px] font-semibold text-white/35 uppercase tracking-widest mb-2 px-0.5">
        {children}
    </p>
);

// =============================================================================
// 1. STYLE SECTION
// =============================================================================

const STYLES: [string, string, string][] = [
    ['auto', 'Auto', '/style/auto.webp'],
    ['mrbeast', 'MrBeast', '/style/mrbeast.webp'],
    ['3DPop-Out', '3D Pop', '/style/3DPop-Out.webp'],
    ['reactionFace', 'Reaction', '/style/reactionFace.webp'],
    ['neonGlow', 'Neon', '/style/neonGlow.webp'],
    ['minimalistClean', 'Minimal', '/style/minimalistClean.webp'],
    ['textFocused', 'Text heavy', '/style/textFocused.webp'],
    ['animatedConcept', 'Anime', '/style/animatedConcept.webp'],
    ['darkContrast', 'Dark', '/style/darkContrast.webp'],
];

interface StyleFieldSectionProps {
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}

export const StyleFieldSection: React.FC<StyleFieldSectionProps> = ({ form, userPlan }) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const currentStyle = form.watch('style');
    const isActive = currentStyle !== 'auto';
    const isLocked = userPlan === 'Basic';
    const chipLabel = isActive
        ? (STYLES.find(([v]) => v === currentStyle)?.[1] ?? 'Style')
        : 'Style';

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <Chip
                        icon={Palette}
                        label={chipLabel}
                        active={isActive}
                        title="Visual style — choose an aesthetic preset for your thumbnail"
                    />
                </PopoverTrigger>

                <PopoverContent
                    className="w-[90vw] md:w-[500px] p-0 bg-[#111] border border-white/[0.08] rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] z-[60]"
                    align="start"
                    sideOffset={8}
                >
                    <PopoverHeader
                        label="Visual style"
                        tooltip="Choose a predefined aesthetic. Auto lets the AI decide based on your title."
                        locked={isLocked}
                        plan="Pro"
                    />
                    <div className="p-3 max-h-[56vh] overflow-y-auto">
                        <FormField
                            control={form.control}
                            name="style"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="grid grid-cols-3 gap-2">
                                        {STYLES.map(([value, label, img]) => (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() => {
                                                    if (isLocked && value !== 'auto') { setShowUpgrade(true); return; }
                                                    field.onChange(value);
                                                }}
                                                className={`
                          relative rounded-xl overflow-hidden border transition-all duration-150 text-left
                          ${field.value === value
                                                        ? 'border-[#FF2D87]/50 ring-1 ring-[#FF2D87]/30'
                                                        : 'border-white/[0.07] hover:border-white/[0.16]'
                                                    }
                          ${isLocked && value !== 'auto' ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
                        `}
                                            >
                                                <div className="relative aspect-video w-full bg-white/[0.03]">
                                                    <Image src={img} alt={label} fill className="object-cover" />
                                                    {field.value === value && (
                                                        <div className="absolute inset-0 bg-[#FF2D87]/10" />
                                                    )}
                                                    {isLocked && value !== 'auto' && (
                                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                                            <Lock className="w-3.5 h-3.5 text-white/50" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className={`px-2 py-1.5 text-[11px] font-medium text-center ${field.value === value ? 'text-[#FF2D87]' : 'text-zinc-400'}`}>
                                                    {label}
                                                </div>
                                            </button>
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
                title="Unlock all styles"
                description={<>Get access to <span className="text-[#FF2D87] font-medium">MrBeast</span>, <span className="text-[#FF2D87] font-medium">3D Pop</span>, and 6 more styles with a Pro plan.</>}
            />
        </>
    );
};

// =============================================================================
// 2. SETTINGS PANEL — aspect ratio + model version combined
// =============================================================================

const RATIOS: [string, string, string][] = [
    ['16:9', '16:9', 'YouTube'],
    ['1:1', '1:1', 'Posts'],
    ['9:16', '9:16', 'Shorts'],
];

const LEGACY_MODELS = ['V3', 'V2', 'V2_Fast'] as const;

interface SettingsPanelProps {
    form: UseFormReturn<FormData>;
    onModelVersionChange?: (version: string) => void;
    userPlan?: string | null;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
    form,
    onModelVersionChange,
    userPlan,
}) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const [upgradeContext, setUpgradeContext] = React.useState<'ratio' | 'model'>('ratio');
    const [showLegacy, setShowLegacy] = React.useState(false);

    const currentRatio = form.watch('aspectRatio');
    const currentModel = form.watch('modelVersion');
    const isRatioLocked = userPlan === 'Basic';
    const isModelLocked = userPlan === 'Basic';

    const ratioChanged = currentRatio && currentRatio !== '16:9';
    const modelChanged = currentModel && currentModel !== 'V4';
    const isActive = !!(ratioChanged || modelChanged);

    const parts: string[] = [];
    if (ratioChanged) parts.push(currentRatio);
    if (modelChanged) parts.push(currentModel === 'V2_Fast' ? 'V2 Fast' : currentModel);
    const chipLabel = parts.length > 0 ? parts.join(' · ') : '';

    const handleRatio = (field: any, ratio: string) => {
        if (isRatioLocked && ratio !== '16:9') {
            setUpgradeContext('ratio');
            setShowUpgrade(true);
            return;
        }
        field.onChange(ratio);
    };

    const handleModel = (field: any, value: string) => {
        if (isModelLocked) {
            setUpgradeContext('model');
            setShowUpgrade(true);
            return;
        }
        field.onChange(value);
        onModelVersionChange?.(value);
    };

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <Chip
                        icon={Settings2}
                        label={chipLabel}
                        active={isActive}
                        title="Generation settings — aspect ratio and AI model"
                    />
                </PopoverTrigger>

                <PopoverContent
                    className="w-72 p-0 bg-[#111] border border-white/[0.08] rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] z-[60]"
                    align="end"
                    sideOffset={8}
                >
                    <PopoverHeader
                        label="Generation settings"
                        tooltip="These settings apply to every generation until you change them."
                    />

                    <div className="p-3 space-y-4">

                        {/* ── Aspect ratio ───────────────────────────────────── */}
                        <div>
                            <SectionLabel>Aspect ratio</SectionLabel>
                            <FormField
                                control={form.control}
                                name="aspectRatio"
                                render={({ field }) => (
                                    <FormItem className="space-y-0">
                                        <div className="grid grid-cols-3 gap-1.5">
                                            {RATIOS.map(([ratio, label, platform]) => {
                                                const selected = field.value === ratio;
                                                const locked = isRatioLocked && ratio !== '16:9';
                                                return (
                                                    <button
                                                        key={ratio}
                                                        type="button"
                                                        onClick={() => handleRatio(field, ratio)}
                                                        className={`
                              flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl
                              border transition-all duration-150
                              ${selected
                                                                ? 'bg-[#FF2D87]/10 border-[#FF2D87]/30'
                                                                : 'bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.06] hover:border-white/[0.12]'
                                                            }
                              ${locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                            `}
                                                    >
                                                        {/* Visual ratio shape */}
                                                        <div className="h-6 flex items-center justify-center">
                                                            <div className={`
                                border-2 rounded-sm
                                ${selected ? 'border-[#FF2D87]' : 'border-white/20'}
                                ${ratio === '16:9' ? 'w-7 h-4' : ratio === '1:1' ? 'w-5 h-5' : 'w-3 h-[22px]'}
                              `} />
                                                        </div>
                                                        <div className="text-center">
                                                            <p className={`text-[11px] font-semibold leading-none ${selected ? 'text-[#FF2D87]' : 'text-zinc-300'}`}>
                                                                {label}
                                                            </p>
                                                            <p className={`text-[9px] mt-0.5 ${selected ? 'text-[#FF2D87]/50' : 'text-zinc-600'}`}>
                                                                {platform}
                                                            </p>
                                                        </div>
                                                        {locked && <Lock className="w-2.5 h-2.5 text-zinc-600" />}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {/* Divider */}
                        <div className="h-px bg-white/[0.05]" />

                        {/* ── AI model ───────────────────────────────────────── */}
                        <div>
                            <SectionLabel>AI model</SectionLabel>
                            <FormField
                                control={form.control}
                                name="modelVersion"
                                render={({ field }) => (
                                    <FormItem className="space-y-1.5">

                                        {/* V4 primary */}
                                        <button
                                            type="button"
                                            onClick={() => handleModel(field, 'V4')}
                                            className={`
                        w-full flex items-center justify-between px-3 py-2.5 rounded-xl
                        border transition-all duration-150 cursor-pointer text-left
                        ${field.value === 'V4'
                                                    ? 'bg-[#FF2D87]/10 border-[#FF2D87]/30'
                                                    : 'bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.06] hover:border-white/[0.12]'
                                                }
                      `}
                                        >
                                            <div>
                                                <span className={`text-xs font-bold ${field.value === 'V4' ? 'text-[#FF2D87]' : 'text-white'}`}>
                                                    V4
                                                </span>
                                                <p className="text-[10px] text-zinc-600 mt-0.5 leading-snug">
                                                    Latest · best quality · face support
                                                </p>
                                            </div>
                                            <span className={`
                        text-[9px] px-1.5 py-0.5 rounded-full font-semibold ml-2 flex-shrink-0
                        ${field.value === 'V4'
                                                    ? 'bg-[#FF2D87]/15 text-[#FF2D87] border border-[#FF2D87]/25'
                                                    : 'bg-green-500/10 text-green-400 border border-green-500/20'
                                                }
                      `}>
                                                Recommended
                                            </span>
                                        </button>

                                        {/* Toggle legacy */}
                                        <button
                                            type="button"
                                            onClick={() => setShowLegacy((v) => !v)}
                                            className="w-full flex items-center justify-center gap-1 py-1.5 text-[10px] text-white/20 hover:text-white/40 transition-colors"
                                        >
                                            {showLegacy ? 'Hide older models' : 'Show older models'}
                                            <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showLegacy ? 'rotate-180' : ''}`} />
                                        </button>

                                        {/* Legacy */}
                                        {showLegacy && (
                                            <div className="space-y-1 pt-1 border-t border-white/[0.04]">
                                                {LEGACY_MODELS.map((v) => {
                                                    const selected = field.value === v;
                                                    const display = v === 'V2_Fast' ? 'V2 Fast' : v;
                                                    return (
                                                        <button
                                                            key={v}
                                                            type="button"
                                                            onClick={() => handleModel(field, v)}
                                                            className={`
                                w-full flex items-center justify-between px-3 py-2 rounded-xl
                                border transition-all duration-150 cursor-pointer
                                ${selected
                                                                    ? 'bg-[#FF2D87]/10 border-[#FF2D87]/30 text-[#FF2D87]'
                                                                    : 'bg-white/[0.02] border-white/[0.05] text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-300'
                                                                }
                              `}
                                                        >
                                                            <span className="text-xs font-medium">{display}</span>
                                                            <span className={`text-[9px] ${selected ? 'text-[#FF2D87]/50' : 'text-zinc-700'}`}>
                                                                Legacy
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                    </div>
                </PopoverContent>
            </Popover>

            <UpgradePopup
                isOpen={showUpgrade}
                onClose={() => setShowUpgrade(false)}
                title={upgradeContext === 'ratio' ? 'Unlock all aspect ratios' : 'Unlock all models'}
                description={
                    upgradeContext === 'ratio'
                        ? 'Create thumbnails for Shorts and posts with Square and Portrait formats.'
                        : 'Access V4 and legacy AI models for more control over generation quality.'
                }
            />
        </>
    );
};

// =============================================================================
// 3. CUSTOM INSTRUCTIONS SECTION
// =============================================================================

interface CustomInstructionsFieldSectionProps {
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}

export const CustomInstructionsFieldSection: React.FC<CustomInstructionsFieldSectionProps> = ({
    form,
    userPlan,
}) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const instructions = form.watch('customInstructions');
    const isActive = !!instructions?.trim();
    const isLocked = userPlan === 'Basic' || userPlan === 'Plus';

    const chipLabel = isActive && instructions?.trim()
        ? instructions.trim().length > 14
            ? `${instructions.trim().slice(0, 14)}…`
            : instructions.trim()
        : 'Instruct';

    return (
        <>
            <Popover onOpenChange={(open) => { if (!open) setTimeout(() => setShowUpgrade(false), 200); }}>
                <PopoverTrigger asChild>
                    <Chip
                        icon={MessageSquare}
                        label={chipLabel}
                        active={isActive}
                        title="Custom instructions — add specific direction for the AI (Pro)"
                    />
                </PopoverTrigger>

                <PopoverContent
                    className="w-[90vw] md:w-96 p-0 bg-[#111] border border-white/[0.08] rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] z-[60]"
                    align="end"
                    sideOffset={8}
                >
                    <PopoverHeader
                        label="Custom instructions"
                        tooltip="Tell the AI exactly what you want — specific colors, effects, or visual elements."
                        locked={isLocked}
                        plan="Pro"
                    />
                    <div className="p-3">
                        <FormField
                            control={form.control}
                            name="customInstructions"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <div onClick={() => { if (isLocked) setShowUpgrade(true); }}>
                                            <Textarea
                                                placeholder={
                                                    isLocked
                                                        ? 'Upgrade to Pro to add custom instructions…'
                                                        : "e.g. 'Red background, bold white text, cinematic lighting'"
                                                }
                                                {...field}
                                                readOnly={isLocked}
                                                className={`
                          min-h-[100px] resize-none rounded-xl text-sm p-3 leading-relaxed
                          text-white placeholder:text-zinc-700 transition-all duration-150
                          ${isLocked
                                                        ? 'bg-white/[0.02] border-white/[0.05] opacity-50 cursor-not-allowed'
                                                        : 'bg-white/[0.03] border-white/[0.08] hover:border-white/[0.14] focus-visible:ring-1 focus-visible:ring-[#FF2D87]/50 focus-visible:border-[#FF2D87]/40'
                                                    }
                        `}
                                            />
                                        </div>
                                    </FormControl>

                                    {!isLocked && (
                                        <p className="text-[10px] text-zinc-600 mt-1.5 leading-relaxed px-0.5">
                                            Keep it short and visual — "red background", "add fire effects", "no text overlay".
                                        </p>
                                    )}
                                    {isLocked && (
                                        <button
                                            type="button"
                                            onClick={() => setShowUpgrade(true)}
                                            className="text-[10px] text-[#FF2D87]/70 hover:text-[#FF2D87] mt-1.5 transition-colors cursor-pointer"
                                        >
                                            Upgrade to Pro to unlock →
                                        </button>
                                    )}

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
                title="Unlock custom instructions"
                description={
                    userPlan === 'Basic'
                        ? 'Custom instructions are available on Plus and Pro plans.'
                        : 'Custom instructions are exclusive to the Pro plan.'
                }
            />
        </>
    );
};

// =============================================================================
// 2. ASPECT RATIO SECTION
// =============================================================================


interface AspectRatioFieldSectionProps {
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}

export const AspectRatioFieldSection: React.FC<AspectRatioFieldSectionProps> = ({
    form,
    userPlan,
}) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const current = form.watch('aspectRatio');
    const isActive = current !== '16:9';
    const isLocked = userPlan === 'Basic';

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <Chip
                        icon={LayoutTemplate}
                        label={current ?? '16:9'}
                        active={isActive}
                        title="Aspect ratio — 16:9 for YouTube, 1:1 for posts, 9:16 for Shorts"
                    />
                </PopoverTrigger>

                <PopoverContent
                    className="w-64 p-0 bg-[#111] border border-white/[0.08] rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] z-[60]"
                    align="start"
                    sideOffset={8}
                >
                    <PopoverHeader
                        label="Aspect ratio"
                        tooltip="16:9 for YouTube thumbnails. 1:1 for posts. 9:16 for Shorts."
                        locked={isLocked}
                        plan="Pro"
                    />
                    <div className="p-3">
                        <FormField
                            control={form.control}
                            name="aspectRatio"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="space-y-1.5">
                                        {RATIOS.map(([ratio, label, platform]) => {
                                            const selected = field.value === ratio;
                                            const locked = isLocked && ratio !== '16:9';
                                            return (
                                                <button
                                                    key={ratio}
                                                    type="button"
                                                    onClick={() => {
                                                        if (locked) { setShowUpgrade(true); return; }
                                                        field.onChange(ratio);
                                                    }}
                                                    className={`
                            w-full flex items-center justify-between px-3 py-2.5 rounded-xl
                            border transition-all duration-150 text-left
                            ${selected
                                                            ? 'bg-[#FF2D87]/10 border-[#FF2D87]/30 text-[#FF2D87]'
                                                            : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200 hover:border-white/[0.12]'
                                                        }
                            ${locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                          `}
                                                >
                                                    <div className="flex items-center gap-2.5">
                                                        {/* Visual ratio indicator */}
                                                        <div className="flex items-center justify-center w-8">
                                                            <div className={`
                                border-2 rounded-sm flex-shrink-0
                                ${selected ? 'border-[#FF2D87]' : 'border-current opacity-50'}
                                ${ratio === '16:9' ? 'w-7 h-4' : ratio === '1:1' ? 'w-5 h-5' : 'w-3 h-5'}
                              `} />
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-semibold">{ratio}</p>
                                                            <p className={`text-[10px] ${selected ? 'text-[#FF2D87]/60' : 'text-zinc-600'}`}>
                                                                {platform}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    {locked && <Lock className="w-3 h-3 text-zinc-600" />}
                                                </button>
                                            );
                                        })}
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
                title="Unlock all aspect ratios"
                description="Create thumbnails for Shorts, Instagram, and more with Square and Portrait formats."
            />
        </>
    );
};
