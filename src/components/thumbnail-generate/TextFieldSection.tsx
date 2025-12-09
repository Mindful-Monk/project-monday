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
import { InfoTooltip } from './FormOptions';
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
                        className={`
                            flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all data-[state=open]:bg-zinc-800 data-[state=open]:text-white data-[state=open]:border-[#8B5CF6] duration-200 border
                            ${isActive
                                ? 'bg-zinc-800 text-white border-[#8B5CF6] shadow-[0_0_10px_-3px_rgba(168,85,247,0.3)]'
                                : 'bg-zinc-900 border-white/10 text-gray-400 hover:text-white hover:bg-zinc-800 hover:border-[#8B5CF6]'
                            }
                        `}
                    >
                        <Type className="w-4 h-4" />
                        <span>Text</span>
                    </button>
                </PopoverTrigger>

                <PopoverContent
                    className="w-80 p-5 bg-[#0F0F0F] z-50 border border-white/10 rounded-xl shadow-2xl text-white"
                    align="start"
                    sideOffset={8}
                >
                    {/* 1. Mode Selection */}
                    <FormField
                        control={form.control}
                        name="includeText"
                        render={({ field }) => (
                            <FormItem className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                                        Text on Thumbnail
                                    </span>
                                    <InfoTooltip content="Auto: AI decides based on context. Yes: Forces text. No: No text at all." />
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    {["auto", "yes", "no"].map((option) => {
                                        const isSelected = field.value === option;
                                        return (
                                            <div
                                                key={option}
                                                onClick={() => field.onChange(option)}
                                                className={`
                                                    cursor-pointer text-center py-2 rounded-lg text-sm font-medium transition-all border
                                                    ${isSelected
                                                        ? 'bg-[#26154c] border-[#8B5CF6] text-purple-200'
                                                        : 'bg-zinc-900 border-white/5 text-gray-500 hover:bg-zinc-800 hover:text-gray-300'
                                                    }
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

                    {/* 2. Custom Text Input */}
                    <div className="my-4 h-px w-full bg-white/5" />

                    <FormField
                        control={form.control}
                        name="textOnThumbnail"
                        render={({ field }) => (
                            <FormItem className="space-y-3">
                                <span className="text-xs font-mono text-gray-400 uppercase tracking-widest flex items-center">
                                    Custom Text <LockBadge />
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
                                                focus-visible:ring-1 focus-visible:ring-[#8B5CF6] focus-visible:[#8B5CF6]
                                                h-10 rounded-lg text-sm pl-3 pr-8 transition-all
                                            "
                                            placeholder="E.g. 'SECRET REVEALED'"
                                            {...field}
                                            autoComplete="off"
                                            readOnly={isLocked}
                                        />
                                        {/* Subtle Icon inside input */}
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none group-focus-within:text-purple-500 transition-colors">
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
                description={<>Upgrade to <span className="text-purple-300 font-medium">Plus</span> or <span className="text-purple-300 font-medium">Pro</span> to add your own commercial custom text.</>}
            />
        </>
    );
};