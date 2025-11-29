// Text field section component for thumbnail generation form

import React from 'react';
import { TextIcon } from 'lucide-react';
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
import { Input } from "@/components/ui/input";
import { FormData } from '@/lib/api/thumbnailGenerateApi';
import { TextOption, InfoTooltip } from './FormOptions';

interface TextFieldSectionProps {
    form: UseFormReturn<FormData>;
}

export const TextFieldSection: React.FC<TextFieldSectionProps> = ({ form }) => {
    return (
        <Popover>
            <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                    <TextIcon className="w-4 h-4" />
                    <span className='hidden sm:block'>Text</span>
                    {(form.watch("includeText") !== "auto" || form.watch("textOnThumbnail") !== "") && (
                        <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                    )}
                </div>
            </PopoverTrigger>
            <PopoverContent className='md:w-96 w-80 p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                <FormField
                    control={form.control}
                    name="includeText"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <TextIcon className="w-4 h-4" />
                                Text on Thumbnail
                                <InfoTooltip content="Control if text appears on your thumbnail. 'Auto' lets AI decide based on your video title." />
                            </FormLabel>
                            <div className="grid grid-cols-3 gap-3 mt-4">
                                {[
                                    ["auto", "Auto"],
                                    ["yes", "Yes"],
                                    ["no", "No"],
                                ].map(([value, label]) => (
                                    <TextOption
                                        key={value}
                                        label={label}
                                        isSelected={field.value === value}
                                        onClick={() => field.onChange(value)}
                                    />
                                ))}
                            </div>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="textOnThumbnail"
                    render={({ field }) => (
                        <FormItem className="mt-6">
                            <FormControl>
                                <Input
                                    className='h-12 rounded-xl md:text-base text-sm border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800'
                                    placeholder="Custom text on thumbnail..."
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
