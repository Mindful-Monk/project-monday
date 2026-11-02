import studio from './StudioComposer.module.css';
import React, { useState, useEffect, useCallback } from 'react';
import { Palette, Settings2, Lock, ChevronDown, LayoutTemplate, MessageSquare, Users, ExternalLink, Loader2, Globe, Search, X as XIcon, Heart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { UseFormReturn, useWatch } from 'react-hook-form';
import { Skeleton } from '@/components/ui/skeleton';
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
    presentation = 'chip',
    description,
    preview,
    ...props
}: {
    icon: React.FC<{ className?: string; strokeWidth?: number }>
    label: string
    active: boolean
    title?: string
    presentation?: 'chip' | 'panel' | 'settings'
    description?: string
    preview?: string
} & React.ButtonHTMLAttributes<HTMLButtonElement>) => presentation === 'settings' ? (
    <button type="button" title={title} data-active={active || undefined} className={studio.settingsSelect} {...props}>
        {preview ? <Image src={preview} alt="" width={24} height={18} sizes="24px" className="h-[18px] w-6 shrink-0 rounded object-cover" /> : <Icon className="size-3.5 shrink-0 text-white/45" strokeWidth={1.5} />}
        <span className="min-w-0 flex-1 truncate">{active ? description : 'Automatic'}</span>
        <ChevronDown size={14} className="shrink-0 text-white/45" aria-hidden="true" />
    </button>
) : presentation === 'panel' ? (
    <button type="button" title={title} data-active={active || undefined}
        className="flex min-h-11 w-full items-center gap-2.5 rounded-[10px] border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-left text-white/80 hover:border-white/15 hover:bg-white/[0.04] data-[active=true]:border-pink-400/25 data-[active=true]:bg-pink-400/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400/60"
        {...props}>
        {preview ? <Image src={preview} alt="" width={32} height={24} sizes="32px" style={{ width: 32, height: 24, objectFit: 'cover' }} className="shrink-0 rounded border border-white/10" /> : <Icon className="size-4 shrink-0 text-white/45" strokeWidth={1.5} />}
        <span className="text-xs font-medium">{label}</span>
        <span className={`ml-auto min-w-0 max-w-[60%] truncate text-[11px] ${active ? 'text-white/75' : 'text-white/40'}`}>{active ? description : 'Automatic'}</span>
        <ChevronDown size={13} className="shrink-0 text-white/40" aria-hidden="true" />
    </button>
) : (
    <button
        type="button"
        title={title}
        data-active={active || undefined}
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
        {preview ? <Image src={preview} alt="" width={28} height={20} sizes="28px" className={studio.styleChipPreview} /> : <Icon className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={2} />}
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
                    <span className="text-xs text-[#FF2D87] font-medium">{plan ?? 'Pro'}</span>
                </div>
            )}
        </div>
        {tooltip && <InfoTooltip content={tooltip} />}
    </div>
);

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
    <p className="text-xs font-semibold text-white/60 uppercase tracking-widest mb-2 px-0.5">
        {children}
    </p>
);

// ─── Style card for the popover ───────────────────────────────────────────────

interface StyleDoc {
    _id: string;
    name: string;
    description: string;
    allImages: string[];   // all uploaded images; first 3 = AI refs
    previewUrl: string;
    isPublic: boolean;
    likeCount: number;
    isFavorited: boolean;
}

const StylePickerCard = ({
    style,
    selected,
    onSelect,
}: {
    style: StyleDoc;
    selected: boolean;
    onSelect: () => void;
}) => (
    <button
        type="button"
        onClick={onSelect}
        className={`
            relative rounded-xl overflow-hidden border transition-all duration-150 text-left cursor-pointer w-full
            ${selected
                ? 'border-[#FF2D87]/50 ring-1 ring-[#FF2D87]/30'
                : 'border-white/[0.07] hover:border-white/[0.16]'
            }
        `}
    >
        <div className="relative aspect-video w-full bg-white/[0.03]">
            <Image src={style.previewUrl} alt={style.name} fill sizes="(max-width: 768px) 30vw, 120px" className="object-cover" />
            {selected && <div className="absolute inset-0 bg-[#FF2D87]/10" />}
            {/* Favorited indicator */}
            {style.isFavorited && (
                <div className="absolute top-1 right-1">
                    <Heart className="w-3 h-3 fill-[#FF2D87] text-[#FF2D87] drop-shadow-[0_0_4px_rgba(255,45,135,0.8)]" />
                </div>
            )}
        </div>
        <div className={`px-2 py-1.5 text-xs font-medium text-center truncate ${selected ? 'text-[#FF2D87]' : 'text-zinc-400'
            }`}>
            {style.name}
        </div>
    </button>
);

// =============================================================================
// 1. STYLE SECTION
// =============================================================================

type StyleTab = 'mine' | 'community';

interface StyleFieldSectionProps {
    presentation?: 'chip' | 'panel' | 'settings';
    triggerId?: string;
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}

export const StyleFieldSection: React.FC<StyleFieldSectionProps> = ({ form, presentation = 'chip', triggerId }) => {
    const [activeTab, setActiveTab] = useState<StyleTab>('mine');
    const [styles, setStyles] = useState<StyleDoc[]>([]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const currentStyle = useWatch({ control: form.control, name: 'style' });
    const preselectedName = useWatch({ control: form.control, name: 'styleName' });
    const styleImages = useWatch({ control: form.control, name: 'styleImages' });
    const selectedStyle = styles.find(s => s._id === currentStyle);
    const selectedStyleName = selectedStyle?.name ?? (currentStyle ? preselectedName : undefined);
    const selectedPreview = currentStyle ? selectedStyle?.previewUrl || styleImages?.[0] : undefined;
    const isActive = Boolean(currentStyle);
    const chipLabel = selectedStyleName || 'Style';

    // Prevent repeated auto-switch; only fires once per popover session
    const checkedEmpty = React.useRef(false);

    const fetchStyles = useCallback(async (tab: StyleTab) => {
        setLoading(true);
        setStyles([]);
        try {
            const res = await fetch(`/api/styles?tab=${tab}&page=1`);
            const json = await res.json();
            if (json.success) {
                setStyles(json.data);
                // Auto-switch to community if user has no own styles (first check only)
                if (tab === 'mine' && !checkedEmpty.current && json.data.length === 0) {
                    checkedEmpty.current = true;
                    setActiveTab('community');
                }
            }
        } catch (e) {
            console.error('Failed to fetch styles', e);
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch on open or tab change; reset the empty-check flag each time popover closes
    useEffect(() => {
        if (open) {
            fetchStyles(activeTab);
        } else {
            checkedEmpty.current = false; // reset so next open can auto-switch again if still empty
        }
    }, [open, activeTab, fetchStyles]);

    const handleTabChange = (tab: StyleTab) => {
        if (tab === activeTab) return;
        setActiveTab(tab);
        setSearchQuery(''); // reset search on tab switch
    };

    const handleSelect = (style: StyleDoc, onChange: (val: string) => void) => {
        // Toggle: deselect if already selected
        if (form.getValues('style') === style._id) {
            onChange('');
            form.setValue('styleName', undefined);
            form.setValue('styleImages', undefined);
            form.setValue('styleDescription', undefined);
            return;
        }
        onChange(style._id);
        form.setValue('styleName', style.name);
        // First 3 of allImages = AI reference examples
        const aiRefs = style.allImages?.slice(0, 3) ?? [];
        form.setValue('styleImages', aiRefs);
        form.setValue('styleDescription', style.description);
    };

    return (
        <>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Chip
                        id={triggerId}
                        icon={Palette}
                        label={presentation === 'panel' ? 'Style' : chipLabel}
                        presentation={presentation}
                        description={isActive ? selectedStyleName || 'Selected style' : 'Choose the look and feel'}
                        preview={selectedPreview}
                        active={isActive}
                        aria-label={`Style: ${selectedStyleName || (isActive ? 'Selected style' : 'Choose a style')}`}
                        title="Visual style — pick from your saved styles or the community"
                    />
                </PopoverTrigger>

                <PopoverContent
                    className="w-[92vw] md:w-[520px] p-0 bg-[#111] border border-white/[0.08] rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] z-[60] overflow-hidden"
                    align="start"
                    sideOffset={8}
                >
                    {/* ── Top bar: tabs + Manage Styles ── */}
                    <div className="flex items-center justify-between px-3 pt-2.5 pb-0 border-b border-white/[0.05]">
                        {/* Tabs */}
                        <div className="flex items-center gap-0.5">
                            {([
                                { key: 'mine' as StyleTab, label: 'My Styles', icon: Palette },
                                { key: 'community' as StyleTab, label: 'Community', icon: Users },
                            ]).map(({ key, label, icon: Icon }) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => handleTabChange(key)}
                                    className={`relative flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors ${activeTab === key
                                        ? 'text-white'
                                        : 'text-zinc-400 hover:text-zinc-400'
                                        }`}
                                >
                                    <Icon className="w-3 h-3" />
                                    {label}
                                    {activeTab === key && (
                                        <span className="absolute bottom-0 left-0 right-0 h-px bg-[#FF2D87] rounded-full" />
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* Manage Styles link */}
                        <Link
                            href="/styles"
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-1 px-2.5 py-1.5 mb-1 rounded-lg text-xs font-semibold text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.05] transition-all"
                        >
                            <ExternalLink className="w-3 h-3" />
                            Manage Styles
                        </Link>
                    </div>

                    {/* ── Search bar ── */}
                    <div className="px-3 pt-2.5 pb-0">
                        <div className="relative flex items-center">
                            <Search className="absolute left-2.5 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search styles…"
                                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg pl-8 pr-8 py-1.5 text-base text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#FF2D87]/40 focus:bg-white/[0.06] transition-all"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-2.5 text-zinc-500 hover:text-zinc-300 transition-colors"
                                >
                                    <XIcon className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="p-3 min-h-[200px] max-h-[52vh] overflow-y-auto">
                        <FormField
                            control={form.control}
                            name="style"
                            render={({ field }) => (
                                <FormItem>
                                    {/* Loading — skeleton cards */}
                                    {loading && (
                                        <div className="grid grid-cols-3 gap-2 p-1">
                                            {Array.from({ length: 6 }).map((_, i) => (
                                                <div key={i} className="rounded-xl overflow-hidden border border-white/[0.05] bg-white/[0.02]">
                                                    <Skeleton className="aspect-video w-full bg-white/[0.07] rounded-none" />
                                                    <div className="p-2 space-y-1.5">
                                                        <Skeleton className="h-2.5 w-3/4 bg-white/[0.06]" />
                                                        <Skeleton className="h-2 w-1/2 bg-white/[0.04]" />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Empty state */}
                                    {!loading && styles.length === 0 && (
                                        <div className="flex flex-col items-center justify-center py-14 gap-3 text-center px-4">
                                            {activeTab === 'mine' ? (
                                                <>
                                                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                                                        <Palette className="w-5 h-5 text-zinc-400" />
                                                    </div>
                                                    <p className="text-xs font-semibold text-zinc-400">No styles yet</p>
                                                    <p className="text-xs text-zinc-400 max-w-[220px]">
                                                        Create your own styles on the Styles page.
                                                    </p>
                                                    <Link
                                                        href="/styles"
                                                        onClick={() => setOpen(false)}
                                                        className="mt-1 text-xs text-[#FF2D87] hover:underline font-semibold"
                                                    >
                                                        Go to Styles →
                                                    </Link>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                                                        <Users className="w-5 h-5 text-zinc-400" />
                                                    </div>
                                                    <p className="text-xs font-semibold text-zinc-400">No community styles yet</p>
                                                    <p className="text-xs text-zinc-400 max-w-[220px]">
                                                        Be the first to publish a style.
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                    )}

                                    {/* Style grid */}
                                    {!loading && styles.length > 0 && (() => {
                                        const filtered = styles.filter(s =>
                                            s.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
                                        );
                                        return filtered.length > 0 ? (
                                            <div className="grid grid-cols-3 gap-2">
                                                {filtered.map(style => (
                                                    <StylePickerCard
                                                        key={style._id}
                                                        style={style}
                                                        selected={field.value === style._id}
                                                        onSelect={() => handleSelect(style, field.onChange)}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-12 gap-2 text-center">
                                                <Search className="w-4 h-4 text-zinc-400" />
                                                <p className="text-xs font-semibold text-zinc-400">No styles match</p>
                                                <p className="text-xs text-zinc-400">Try a different search term.</p>
                                            </div>
                                        );
                                    })()}
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </PopoverContent>
            </Popover>

            <UpgradePopup
                isOpen={false}
                onClose={() => { }}
                title="Unlock all styles"
                description={<>Get access to <span className="text-[#FF2D87] font-medium">custom styles</span> with a Pro plan.</>}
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

const LEGACY_MODELS = ['V3'] as const;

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

    const currentRatio = useWatch({ control: form.control, name: 'aspectRatio' });
    const currentModel = useWatch({ control: form.control, name: 'modelVersion' });
    const isRatioLocked = userPlan === 'Free' || !userPlan;
    const isModelLocked = userPlan === 'Free' || !userPlan;

    const ratioChanged = currentRatio && currentRatio !== '16:9';
    const modelChanged = currentModel && currentModel !== 'V4';
    const isActive = !!(ratioChanged || modelChanged);

    const parts: string[] = [];
    if (ratioChanged) parts.push(currentRatio);
    if (modelChanged) parts.push(currentModel);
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
                                                            <p className={`text-xs font-semibold leading-none ${selected ? 'text-[#FF2D87]' : 'text-zinc-300'}`}>
                                                                {label}
                                                            </p>
                                                            <p className={`text-xs mt-0.5 ${selected ? 'text-[#FF2D87]/50' : 'text-zinc-400'}`}>
                                                                {platform}
                                                            </p>
                                                        </div>
                                                        {locked && <Lock className="w-2.5 h-2.5 text-zinc-400" />}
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
                                                <p className="text-xs text-zinc-400 mt-0.5 leading-snug">
                                                    Latest · thinking · live data
                                                </p>
                                            </div>
                                            <span className={`
                        text-xs px-1.5 py-0.5 rounded-full font-semibold ml-2 flex-shrink-0
                        ${field.value === 'V4'
                                                    ? 'bg-[#FF2D87]/15 text-[#FF2D87] border border-[#FF2D87]/25'
                                                    : 'bg-green-500/10 text-green-400 border border-green-500/20'
                                                }
                      `}>
                                                Recommended
                                            </span>
                                        </button>

                                        {/* V4 Mini primary */}
                                        <button
                                            type="button"
                                            onClick={() => handleModel(field, 'V4_mini')}
                                            className={`
                        w-full flex items-center justify-between px-3 py-2.5 rounded-xl
                        border transition-all duration-150 cursor-pointer text-left
                        ${field.value === 'V4_mini'
                                                    ? 'bg-[#FF2D87]/10 border-[#FF2D87]/30'
                                                    : 'bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.06] hover:border-white/[0.12]'
                                                }
                      `}
                                        >
                                            <div>
                                                <span className={`text-xs font-bold ${field.value === 'V4_mini' ? 'text-[#FF2D87]' : 'text-white'}`}>
                                                    V4 Mini
                                                </span>
                                                <p className="text-xs text-zinc-400 mt-0.5 leading-snug">
                                                    Faster · thinking · cost-effective
                                                </p>
                                            </div>
                                            <span className={`
                        text-xs px-1.5 py-0.5 rounded-full font-semibold ml-2 flex-shrink-0
                        ${field.value === 'V4_mini'
                                                    ? 'bg-[#FF2D87]/15 text-[#FF2D87] border border-[#FF2D87]/25'
                                                    : 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20'
                                                }
                      `}>
                                                Fast
                                            </span>
                                        </button>

                                        {/* Toggle legacy */}
                                        <button
                                            type="button"
                                            onClick={() => setShowLegacy((v) => !v)}
                                            className="w-full flex items-center justify-center gap-1 py-1.5 text-xs text-white/60 hover:text-white/60 transition-colors"
                                        >
                                            {showLegacy ? 'Hide older models' : 'Show older models'}
                                            <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showLegacy ? 'rotate-180' : ''}`} />
                                        </button>

                                        {/* Legacy */}
                                        {showLegacy && (
                                            <div className="space-y-1 pt-1 border-t border-white/[0.04]">
                                                {LEGACY_MODELS.map((v) => {
                                                    const selected = field.value === v;
                                                    const display = v;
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
                                                            <span className={`text-xs ${selected ? 'text-[#FF2D87]/50' : 'text-zinc-700'}`}>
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
}) => {
    const instructions = useWatch({ control: form.control, name: 'customInstructions' });
    const isActive = !!instructions?.trim();

    const chipLabel = isActive && instructions?.trim()
        ? instructions.trim().length > 14
            ? `${instructions.trim().slice(0, 14)}…`
            : instructions.trim()
        : 'Instruct';

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <Chip
                        icon={MessageSquare}
                        label={chipLabel}
                        active={isActive}
                        title="Custom instructions — add specific direction for the AI"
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
                    />
                    <div className="p-3">
                        <FormField
                            control={form.control}
                            name="customInstructions"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Textarea
                                            placeholder="e.g. 'Red background, bold white text, cinematic lighting'"
                                            {...field}
                                            className="min-h-[100px] resize-none rounded-xl text-base p-3 leading-relaxed text-white placeholder:text-zinc-700 transition-all duration-150 bg-white/[0.03] border-white/[0.08] hover:border-white/[0.14] focus-visible:ring-1 focus-visible:ring-[#FF2D87]/50 focus-visible:border-[#FF2D87]/40"
                                        />
                                    </FormControl>

                                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed px-0.5">
                                        Keep it short and visual — "red background", "add fire effects", "no text overlay".
                                    </p>

                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </PopoverContent>
            </Popover>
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
    const current = useWatch({ control: form.control, name: 'aspectRatio' });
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
                                                            <p className={`text-xs ${selected ? 'text-[#FF2D87]/60' : 'text-zinc-400'}`}>
                                                                {platform}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    {locked && <Lock className="w-3 h-3 text-zinc-400" />}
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
