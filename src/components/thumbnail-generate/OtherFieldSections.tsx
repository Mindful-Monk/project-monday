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
import { StyleOption, AspectRatioOption, ModelVersionOption, InfoTooltip, activeChipCls, inactiveChipCls } from './FormOptions';
import { UpgradePopup } from '@/components/UpgradePopup';
import LockBadge from '@/app/customElements/LockBadge';

// ── Shared trigger button class ───────────────────────────────────────────────
const triggerCls = (isActive: boolean) =>
    `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 border ${isActive ? activeChipCls : inactiveChipCls}`;

// ── Shared popover content class ──────────────────────────────────────────────
const popoverContentCls = 'p-0 bg-[#111111] border border-white/[0.08] rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] z-[60]';

// ── Shared popover header ─────────────────────────────────────────────────────
const PopoverHeader = ({ label, tooltip }: { label: React.ReactNode; tooltip?: string }) => (
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
        <span className="text-xs font-semibold text-zinc-400">{label}</span>
        {tooltip && <InfoTooltip content={tooltip} />}
    </div>
);

// ── Section divider ───────────────────────────────────────────────────────────
const Divider = () => <div className="my-3 h-px w-full bg-white/[0.05]" />;

// =============================================================================
// 1. STYLE SECTION
// =============================================================================
interface StyleFieldSectionProps {
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}

export const StyleFieldSection: React.FC<StyleFieldSectionProps> = ({ form, userPlan }) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const isActive = form.watch('style') !== 'auto';
    const isLocked = userPlan === 'Basic';

    const styles = [
        ['auto',             'Auto',      '/style/auto.webp'],
        ['mrbeast',          'MrBeast',   '/style/mrbeast.webp'],
        ['3DPop-Out',        '3D Pop',    '/style/3DPop-Out.webp'],
        ['reactionFace',     'Reaction',  '/style/reactionFace.webp'],
        ['neonGlow',         'Neon glow', '/style/neonGlow.webp'],
        ['minimalistClean',  'Minimal',   '/style/minimalistClean.webp'],
        ['textFocused',      'Text-heavy','/style/textFocused.webp'],
        ['animatedConcept',  'Anime',     '/style/animatedConcept.webp'],
        ['darkContrast',     'Dark',      '/style/darkContrast.webp'],
    ];

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <button type="button" title="Visual style — choose an aesthetic preset" className={triggerCls(isActive)}>
                        <Palette className="w-3.5 h-3.5" strokeWidth={2} />
                        <span>Style</span>
                    </button>
                </PopoverTrigger>

                <PopoverContent
                    className={`${popoverContentCls} w-[90vw] md:w-[520px]`}
                    align="start"
                    sideOffset={10}
                    arrowPadding={8}
                >
                    <PopoverHeader label={<>Visual style <LockBadge /></>} tooltip="Select a predefined aesthetic for your thumbnail." />
                    <div className="p-3 max-h-[60vh] overflow-y-auto">
                        <FormField
                            control={form.control}
                            name="style"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="grid grid-cols-3 gap-2">
                                        {styles.map(([value, label, img]) => (
                                            <StyleOption
                                                key={value}
                                                label={label}
                                                img={img}
                                                isSelected={field.value === value}
                                                onClick={() => {
                                                    if (isLocked) { setShowUpgrade(true); return; }
                                                    field.onChange(value);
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
                title="Unlock premium styles"
                description={<>Get access to exclusive styles like <span className="text-[#FF4D9E]">MrBeast</span>, <span className="text-[#FF4D9E]">3D Pop</span>, and more with Pro.</>}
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

export const AspectRatioFieldSection: React.FC<AspectRatioFieldSectionProps> = ({ form, userPlan }) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const current = form.watch('aspectRatio');
    const isActive = current !== '16:9';
    const isLocked = userPlan === 'Basic';

    const ratios = [
        ['16:9', 'Landscape'],
        ['1:1',  'Square'],
        ['9:16', 'Shorts'],
    ];

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <button type="button" title="Aspect ratio — 16:9 for YouTube, 1:1 for posts, 9:16 for Shorts" className={triggerCls(isActive)}>
                        <LayoutTemplate className="w-3.5 h-3.5" strokeWidth={2} />
                        <span>{current || '16:9'}</span>
                    </button>
                </PopoverTrigger>

                <PopoverContent
                    className={`${popoverContentCls} w-72`}
                    align="start"
                    sideOffset={10}
                >
                    <PopoverHeader label={<>Dimensions <LockBadge /></>} tooltip="16:9 for YouTube, 1:1 for posts, 9:16 for Shorts." />
                    <div className="p-3">
                        <FormField
                            control={form.control}
                            name="aspectRatio"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="grid grid-cols-3 gap-2">
                                        {ratios.map(([ratio, label]) => (
                                            <div key={ratio} onClick={() => {
                                                if (isLocked) { setShowUpgrade(true); return; }
                                                field.onChange(ratio);
                                            }}>
                                                <AspectRatioOption ratio={ratio} label={label} isSelected={field.value === ratio} />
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
                title="Unlock aspect ratios"
                description="Create content for Shorts, Instagram, and more with custom aspect ratios."
            />
        </>
    );
};

// =============================================================================
// 3. MODEL VERSION SECTION
// =============================================================================
interface ModelVersionFieldSectionProps {
    form: UseFormReturn<FormData>;
    onModelVersionChange?: (version: string) => void;
    userPlan?: string | null;
}

export const ModelVersionFieldSection: React.FC<ModelVersionFieldSectionProps> = ({ form, onModelVersionChange, userPlan }) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const [showLegacy, setShowLegacy] = React.useState(false);
    const currentModel = form.watch('modelVersion');
    const label = currentModel === 'V2_Fast' ? 'V2 Fast' : currentModel;
    const isActive = currentModel !== 'V4';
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
                    <button type="button" title="AI model — V4 is the latest and most capable" className={triggerCls(isActive)}>
                        <Zap className="w-3.5 h-3.5" strokeWidth={2} />
                        <span>{label}</span>
                    </button>
                </PopoverTrigger>

                <PopoverContent
                    className={`${popoverContentCls} w-80`}
                    align="start"
                    sideOffset={10}
                >
                    <PopoverHeader label={<>AI model <LockBadge /></>} />
                    <div className="p-2">
                        <FormField
                            control={form.control}
                            name="modelVersion"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="space-y-1">
                                        <div onClick={() => handleSelect(field, 'V4')}>
                                            <ModelVersionOption value="V4" isSelected={field.value === 'V4'} onClick={() => {}} />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setShowLegacy(v => !v)}
                                            className="w-full flex items-center justify-center gap-1.5 py-2 text-[11px] text-white/25 hover:text-white/45 transition-colors"
                                        >
                                            <span>{showLegacy ? 'Hide older models' : 'Show older models'}</span>
                                            <svg className={`w-3 h-3 transition-transform duration-200 ${showLegacy ? 'rotate-180' : ''}`} viewBox="0 0 12 12" fill="none">
                                                <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </button>

                                        {showLegacy && (
                                            <div className="space-y-1 pt-1 border-t border-white/[0.05]">
                                                {(['V3', 'V2', 'V2_Fast'] as const).map((v) => (
                                                    <div key={v} onClick={() => handleSelect(field, v)}>
                                                        <ModelVersionOption value={v} isSelected={field.value === v} onClick={() => {}} />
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
                title="Unlock advanced models"
                description="Get access to our latest and fastest AI models for superior generation quality."
            />
        </>
    );
};

// =============================================================================
// 4. CUSTOM INSTRUCTIONS SECTION
// =============================================================================
interface CustomInstructionsFieldSectionProps {
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}

export const CustomInstructionsFieldSection: React.FC<CustomInstructionsFieldSectionProps> = ({ form, userPlan }) => {
    const [showUpgrade, setShowUpgrade] = React.useState(false);
    const isActive = form.watch('customInstructions') !== '';
    const isLocked = userPlan === 'Basic' || userPlan === 'Plus';

    const onOpenChange = (open: boolean) => {
        if (!open) setTimeout(() => setShowUpgrade(false), 200);
    };

    return (
        <>
            <Popover onOpenChange={onOpenChange}>
                <PopoverTrigger asChild>
                    <button type="button" title="Advanced instructions — add specific details like background color or effects (Pro)" className={triggerCls(isActive)}>
                        <Settings2 className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                </PopoverTrigger>

                <PopoverContent
                    className={`${popoverContentCls} w-[90vw] md:w-96`}
                    align="end"
                    sideOffset={10}
                >
                    <PopoverHeader
                        label={<>Advanced instructions <LockBadge /></>}
                        tooltip="Specific details like 'make background green' or 'add glowing effects'."
                    />
                    <div className="p-4">
                        <FormField
                            control={form.control}
                            name="customInstructions"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <div
                                            onClick={() => { if (isLocked) setShowUpgrade(true); }}
                                        >
                                            <Textarea
                                                className="
                                                    min-h-[110px] resize-none rounded-xl
                                                    bg-white/[0.03] border-white/[0.08] text-white placeholder:text-zinc-700
                                                    focus-visible:ring-1 focus-visible:ring-[#FF2D87]/50 focus-visible:border-[#FF2D87]/40
                                                    text-sm p-3 leading-relaxed
                                                "
                                                placeholder="E.g. 'Make the background neon green and add glowing text effects...'"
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
                title="Unlock custom instructions"
                description={userPlan === 'Basic'
                    ? 'Detailed prompt engineering is available on Plus and Pro plans.'
                    : 'Detailed prompt engineering is exclusive to the Pro plan.'
                }
            />
        </>
    );
};