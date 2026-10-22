import React from 'react';
import { Type, Lock } from 'lucide-react';
import { UseFormReturn, useWatch } from 'react-hook-form';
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
import { Input } from "@/components/ui/input";
import { FormData } from '@/lib/api/thumbnailGenerateApi';
import { InfoTooltip } from './FormOptions';
import { UpgradePopup } from '@/components/UpgradePopup';

interface TextFieldSectionProps {
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

const TEXT_OPTIONS = [
    {
        value: 'auto',
        label: 'Auto',
        description: 'AI decides what text to include',
    },
    {
        value: 'yes',
        label: 'Yes',
        description: 'Always include text',
    },
    {
        value: 'no',
        label: 'No',
        description: 'No text on thumbnail',
    },
] as const;

/** Returns the label shown on the chip based on current form values */
function getChipLabel(
    includeText: string,
    textOnThumbnail: string
): string {
    if (textOnThumbnail?.trim()) {
        // Truncate long custom text so chip doesn't overflow
        const trimmed = textOnThumbnail.trim();
        return trimmed.length > 12 ? `"${trimmed.slice(0, 12)}…"` : `"${trimmed}"`;
    }
    if (includeText === 'yes') return 'Text: Yes';
    if (includeText === 'no') return 'Text: Off';
    return 'Text';
}

/** True when the user has changed from the default state */
function isConfigured(includeText: string, textOnThumbnail: string): boolean {
    return includeText !== 'auto' || !!textOnThumbnail?.trim();
}

// ─── Component ─────────────────────────────────────────────────────────────────

export const TextFieldSection: React.FC<TextFieldSectionProps> = ({
    form,
    userPlan,
}) => {
    const includeText = useWatch({ control: form.control, name: 'includeText' });
    const textOnThumbnail = useWatch({ control: form.control, name: 'textOnThumbnail' });
    const isLocked = userPlan === 'Basic';
    const configured = isConfigured(includeText!, textOnThumbnail!);

    const [showUpgradePopup, setShowUpgradePopup] = React.useState(false);

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    {/* ── Chip — shows current value so config is visible at a glance ── */}
                    <button
                        type="button"
                        title="Text on thumbnail — control whether AI adds overlay text"
                        className={`
              inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl
              text-xs font-medium border transition-all duration-200
              data-[state=open]:bg-[#FF2D87]/10
              data-[state=open]:border-[#FF2D87]/30
              data-[state=open]:text-[#FF2D87]
              ${configured
                                ? 'bg-[#FF2D87]/10 border-[#FF2D87]/25 text-[#FF2D87]'
                                : 'bg-white/[0.04] border-white/[0.08] text-white/50 hover:bg-white/[0.07] hover:text-white/70'
                            }
            `}
                    >
                        <Type className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={2} />
                        <span>{getChipLabel(includeText!, textOnThumbnail!)}</span>
                        {configured && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF2D87] flex-shrink-0" />
                        )}
                    </button>
                </PopoverTrigger>

                {/* ── Popover ─────────────────────────────────────────────────────── */}
                <PopoverContent
                    className="w-72 p-0 bg-[#111] border border-white/[0.08] rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] z-[60]"
                    align="start"
                    sideOffset={8}
                >

                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 ">
                        <span className="text-xs font-semibold text-white/70">
                            Text on thumbnail
                        </span>
                        <InfoTooltip content="Auto: AI decides. Yes: always add text. No: no text on thumbnail." />
                    </div>

                    {/* Mode selector */}
                    <FormField
                        control={form.control}
                        name="includeText"
                        render={({ field }) => (
                            <FormItem className="space-y-0 p-3">
                                <div className="grid grid-cols-3 gap-2">
                                    {TEXT_OPTIONS.map(({ value, label, description }) => {
                                        const selected = field.value === value;
                                        return (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() => field.onChange(value)}
                                                title={description}
                                                className={`
                          py-2.5 rounded-xl text-xs font-semibold
                          border transition-all duration-150 cursor-pointer
                          ${selected
                                                        ? 'bg-[#FF2D87]/15 border-[#FF2D87]/35 text-[#FF2D87]'
                                                        : 'bg-white/[0.03] border-white/[0.07] text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-300 hover:border-white/[0.12]'
                                                    }
                        `}
                                            >
                                                {label}
                                            </button>
                                        );
                                    })}
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* Divider */}
                    <div className="mx-4 h-px bg-white/[0.05]" />

                    {/* Custom text */}
                    <FormField
                        control={form.control}
                        name="textOnThumbnail"
                        render={({ field }) => (
                            <FormItem className="space-y-0 p-3 pt-3">

                                {/* Label row */}
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xs font-semibold text-white/60">
                                        Custom text</span>
                                    {isLocked && (
                                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FF2D87]/10 border border-[#FF2D87]/20">
                                            <Lock className="w-2.5 h-2.5 text-[#FF2D87]" />
                                            <span className="text-[10px] text-[#FF2D87] font-medium">
                                                Pro
                                            </span>
                                        </div>
                                    )}

                                </div>

                                <FormControl>
                                    <div
                                        className="relative"
                                        onClick={() => {
                                            if (isLocked) setShowUpgradePopup(true);
                                        }}
                                    >
                                        <Input
                                            placeholder="e.g. SECRET REVEALED"
                                            autoComplete="off"
                                            readOnly={isLocked}
                                            {...field}
                                            className={`
                        h-9 rounded-xl text-xs pl-3 pr-8
                        bg-white/[0.04] border text-white
                        placeholder:text-zinc-600
                        transition-all duration-150
                        ${isLocked
                                                    ? 'border-white/[0.06] opacity-50 cursor-not-allowed select-none'
                                                    : 'border-white/[0.08] focus-visible:ring-1 focus-visible:ring-[#FF2D87] focus-visible:border-[#FF2D87]/40 hover:border-white/[0.14]'
                                                }
                      `}
                                        />
                                        <div className={`
                      absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none
                      transition-colors duration-150
                      ${isLocked ? 'text-zinc-700' : 'text-zinc-600 group-focus-within:text-[#FF2D87]'}
                    `}>
                                            {isLocked
                                                ? <Lock className="w-3 h-3" />
                                                : <Type className="w-3 h-3" />
                                            }
                                        </div>
                                    </div>
                                </FormControl>

                                {/* Helper text */}
                                {!isLocked && (
                                    <p className="text-[10px] text-zinc-600 mt-1.5 leading-relaxed">
                                        Overrides AI text. Use short, bold phrases for best results.
                                    </p>
                                )}
                                {isLocked && (
                                    <button
                                        type="button"
                                        onClick={() => setShowUpgradePopup(true)}
                                        className="text-[10px] text-[#FF2D87]/70 hover:text-[#FF2D87] mt-1.5 transition-colors cursor-pointer"
                                    >
                                        Upgrade to unlock →
                                    </button>
                                )}

                                <FormMessage />
                            </FormItem>
                        )}
                    />

                </PopoverContent>
            </Popover>

            <UpgradePopup
                isOpen={showUpgradePopup}
                onClose={() => setShowUpgradePopup(false)}
                title="Unlock Custom Text"
                description={
                    <>
                        Upgrade to{' '}
                        <span className="text-[#FF2D87] font-medium">Pro</span>{' '}
                        to add your own custom text to every thumbnail.
                    </>
                }
            />
        </>
    );
};