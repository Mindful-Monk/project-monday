// Text field section component for thumbnail generation form

import React from 'react';
import { Type } from 'lucide-react';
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
import { Input } from "@/components/ui/input";
import { FormData } from '@/lib/api/thumbnailGenerateApi';
import { activeChipCls, inactiveChipCls, InfoTooltip } from './FormOptions';
import LockBadge from '@/app/customElements/LockBadge';
import { UpgradePopup } from '@/components/UpgradePopup';

interface TextFieldSectionProps {
    form: UseFormReturn<FormData>;
    userPlan?: string | null;
}

export const TextFieldSection: React.FC<TextFieldSectionProps> = ({ form, userPlan }) => {
    const isActive = form.watch("includeText") !== "auto" || form.watch("textOnThumbnail") !== "";
    const isLocked = userPlan === 'Basic';
    const [showUpgradePopup, setShowUpgradePopup] = React.useState(false);

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <button
                        title="Text on thumbnail — control whether AI adds overlay text, and set your own custom text"
                        className={`
                            inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all data-[state=open]:bg-[#FF2D87]/15 data-[state=open]:text-[#FF4D9E] data-[state=open]:border-[#FF2D87]/50 duration-200 border
                            ${isActive ? activeChipCls : inactiveChipCls}
                        `}
                    >
                        <Type className="w-3.5 h-3.5" strokeWidth={2} />
                        <span>Text</span>
                    </button>
                </PopoverTrigger>

                <PopoverContent
                    className="w-80 p-0 bg-[#111111] border border-white/[0.08] rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] z-[60]"
                    align="start"
                    sideOffset={10}
                >
                    {/* 1. Mode selection */}
                    <FormField
                        control={form.control}
                        name="includeText"
                        render={({ field }) => (
                            <FormItem className="space-y-0">
                                <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
                                    <span className="text-xs font-semibold text-zinc-400">Text on thumbnail</span>
                                    <InfoTooltip content="Auto: AI decides. Yes: forces text. No: removes text entirely." />
                                </div>

                                <div className="grid grid-cols-3 gap-2 p-3">
                                    {['auto', 'yes', 'no'].map((option) => {
                                        const isSel = field.value === option;
                                        return (
                                            <div
                                                key={option}
                                                onClick={() => field.onChange(option)}
                                                className={`
                                                    cursor-pointer text-center py-2 rounded-xl text-xs font-semibold transition-all border
                                                    ${isSel ? activeChipCls : 'bg-white/[0.03] border-white/10 text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-300'}
                                                `}
                                            >
                                                {option.charAt(0).toUpperCase() + option.slice(1)}
                                            </div>
                                        );
                                    })}
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="mx-4 h-px bg-white/[0.05]" />

                    {/* 2. Custom text input */}
                    <FormField
                        control={form.control}
                        name="textOnThumbnail"
                        render={({ field }) => (
                            <FormItem className="space-y-0">
                                <div className="px-4 pt-3 pb-1" />
                                <span className="text-xs font-semibold text-zinc-400 flex items-center">
                                    Custom text <LockBadge />
                                </span>
                                <FormControl>
                                    <div
                                        className="relative group"
                                        onClick={() => {
                                            if (isLocked) {
                                                setShowUpgradePopup(true);
                                            }
                                        }}
                                    >
                                        <Input
                                            className="
                                                bg-zinc-900 border-white/10 text-white placeholder:text-gray-600
                                                focus-visible:ring-1 focus-visible:ring-[#FF2D87] focus-visible:[#FF2D87]
                                                h-10 rounded-lg text-sm pl-3 pr-8 transition-all
                                            "
                                            placeholder="E.g. 'SECRET REVEALED'"
                                            {...field}
                                            autoComplete="off"
                                            readOnly={isLocked}
                                        />
                                        {/* Subtle Icon inside input */}
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none group-focus-within:text-[#FF2D87] transition-colors">
                                            <Type className="w-3.5 h-3.5" />
                                        </div>
                                    </div>
                                </FormControl>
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
                description={<>Upgrade to <span className="text-[#FF4D9E] font-medium">Plus</span> or <span className="text-[#FF4D9E] font-medium">Pro</span> to add your own commercial custom text.</>}
            />
        </>
    );
};