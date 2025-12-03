// Face field section component for thumbnail generation form

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { User, UploadIcon, X, Sparkles, PlusIcon } from 'lucide-react';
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
import { PersonOption, InfoTooltip } from './FormOptions';

interface FaceFieldSectionProps {
    form: UseFormReturn<FormData>;
}

type UploadError = {
    title?: string;
    message: string;
};

export const FaceFieldSection: React.FC<FaceFieldSectionProps> = ({ form }) => {
    const [faceImages, setFaceImages] = useState<string[]>([]);
    const [isDragOver, setIsDragOver] = useState(false);
    const [uploadErrors, setUploadErrors] = useState<UploadError[]>([]);

    // Sync faceImages state with form field value
    useEffect(() => {
        if (faceImages.length > 0) {
            form.setValue("faceImages", faceImages, { shouldValidate: true });
        } else {
            form.setValue("faceImages", faceImages, { shouldValidate: false });
        }
    }, [faceImages, form]);

    const modelVersion = form.watch("modelVersion");
    const maxImages = modelVersion === "V2" ? 1 : modelVersion === "V2_Fast" ? 2 : 7;

    const handleImageUpload = (file: File) => {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

        if (!file || !allowedTypes.includes(file.type.toLowerCase())) {
            setUploadErrors(prev => {
                const newErrors = [...prev, {
                    title: "Invalid Image Format",
                    message: `${file?.name || 'File'} must be JPEG, PNG, or WebP format`
                }];
                return newErrors;
            });
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setUploadErrors(prev => [...prev, {
                title: "File too large",
                message: `${file.name} is too large. Maximum size is 10MB`
            }]);
            return;
        }

        if (faceImages.length >= maxImages) {
            setUploadErrors(prev => [...prev, {
                message: `Maximum ${maxImages} images allowed for ${modelVersion}`
            }]);
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const result = event.target?.result as string;
            setFaceImages((prev) => {
                if (prev.length >= maxImages) return prev; // Double check
                return [...prev, result];
            });
        };
        reader.onerror = () => {
            setUploadErrors(prev => [...prev, {
                message: `Failed to read ${file.name}`
            }]);
        };
        reader.readAsDataURL(file);
    };

    const removeImage = (index: number) => {
        setFaceImages((prev) => prev.filter((_, i) => i !== index));
        setUploadErrors([]);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
        setUploadErrors([]);

        const files = Array.from(e.dataTransfer.files);
        // Only take up to maxImages
        const remainingSlots = maxImages - faceImages.length;
        files.slice(0, remainingSlots).forEach(file => {
            handleImageUpload(file);
        });
    };

    return (
        <Popover>
            <PopoverTrigger className='group relative overflow-hidden bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 data-[state=open]:bg-gray-200 dark:data-[state=open]:bg-gray-700 px-5 py-3 rounded-2xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50'>
                <div className='flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300'>
                    <User className="w-4 h-4" />
                    <span className='hidden sm:block'>Image</span>
                    {(form.watch("includePerson") !== "auto" || (form.watch("faceImages")?.length ?? 0) > 0) && (
                        <div className="w-1 h-1 dark:bg-blue-300 bg-blue-500 rounded-full"></div>
                    )}
                </div>
            </PopoverTrigger>
            <PopoverContent className='md:w-96 w-80 p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                <FormField
                    control={form.control}
                    name="includePerson"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <User className="w-4 h-4" />
                                Include Person
                                <InfoTooltip content="Choose how people or objects appear in your thumbnail. Auto lets AI decide based on your content." />
                            </FormLabel>
                            <div className="grid grid-cols-3 gap-3 mt-4">
                                {[
                                    ["auto", "Auto"],
                                    ["yes", "Yes"],
                                    ["no", "No"],
                                ].map(([value, label]) => (
                                    <PersonOption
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

                {/* Face Upload - Only available in V2 */}
                {form.watch("modelVersion") === "V1" ? (
                    <div className="mt-6 p-4 bg-linear-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg">
                                <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="flex-1">
                                <h4 className="text-blue-800 dark:text-blue-200 font-semibold mb-1">
                                    Custom Images Available in Higher Version
                                </h4>
                                <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                                    Use your own face, logo, branding or reference image in the thumbnails—available higher version.
                                </p>
                                {/* <button
                                    type="button"
                                    onClick={() => window.location.href = '/pricing'}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                                >
                                    Upgrade Now
                                </button> */}
                            </div>
                        </div>
                    </div>
                ) : (
                    <FormField
                        control={form.control}
                        name="faceImages"
                        render={({ field }) => (
                            <FormItem className="space-y-4 sm:space-y-6 mt-6">
                                <FormLabel className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                    <User className="w-4 h-4" />
                                    Upload Images
                                    <InfoTooltip content="Use your own face, logo, branding or reference images in the thumbnail." />
                                </FormLabel>
                                <FormControl>
                                    <div
                                        className={`relative border-2 border-dashed rounded-2xl sm:rounded-3xl lg:rounded-3xl p-3 px-5 transition-all duration-700 ${faceImages.length > 0
                                            ? 'border-blue-400/60 bg-linear-to-br from-blue-50/50 to-purple-50/30 dark:from-blue-900/20 dark:to-purple-900/10 shadow-xl shadow-blue-500/10 ring-1 ring-blue-400/30'
                                            : isDragOver
                                                ? 'border-blue-400/60 bg-linear-to-br from-blue-50/50 to-purple-50/30 dark:from-blue-900/20 dark:to-purple-900/10 shadow-xl shadow-blue-500/10 scale-[1.01] ring-1 ring-blue-400/30'
                                                : 'border-gray-300/60 dark:border-gray-600/60 bg-linear-to-br from-gray-50/30 to-gray-100/50 dark:from-gray-800/30 dark:to-gray-900/50 hover:border-gray-400/80 dark:hover:border-gray-500/80 hover:bg-linear-to-br hover:from-gray-100/50 hover:to-gray-200/30 dark:hover:from-gray-700/40 dark:hover:to-gray-800/40'
                                            }`}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                    >
                                        {faceImages.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center min-h-fit text-center">

                                                {/* Enhanced text content */}
                                                <div className="space-y-4 sm:space-y-5 mb-8 sm:mb-10">
                                                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-gray-800 dark:text-gray-200">
                                                        Drop your images here
                                                    </h3>
                                                    <div className="flex items-center justify-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                                                        <span className="px-3 py-1 bg-gray-200/60 dark:bg-gray-700/60 rounded-full">JPG</span>
                                                        <span className="px-3 py-1 bg-gray-200/60 dark:bg-gray-700/60 rounded-full">PNG</span>
                                                        <span className="px-3 py-1 bg-gray-200/60 dark:bg-gray-700/60 rounded-full">WebP</span>
                                                        <span className="px-3 py-1 bg-gray-200/60 dark:bg-gray-700/60 rounded-full">Max 10MB</span>
                                                    </div>
                                                </div>

                                                {/* Enhanced upload button */}
                                                <label htmlFor="face-image-upload" className="cursor-pointer group/btn">
                                                    <div className=" bg-blue-600  hover:bg-blue-700 text-white px-3 sm:px-5 lg:px-7 py-2 sm:py-2.5 lg:py-3 rounded-xl sm:rounded-2xl lg:rounded-3xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-xl shadow-lg text-xs sm:text-sm lg:text-base relative overflow-hidden">
                                                        <span className="relative z-10">Choose Files</span>
                                                        <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                                                    </div>
                                                    <input
                                                        id="face-image-upload"
                                                        type="file"
                                                        accept="image/jpeg,image/jpg,image/png,image/webp"
                                                        multiple
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            setUploadErrors([]);
                                                            const files = Array.from(e.target.files || []);
                                                            // Only take up to maxImages
                                                            const remainingSlots = maxImages - faceImages.length;
                                                            files.slice(0, remainingSlots).forEach(file => handleImageUpload(file));
                                                        }}
                                                        aria-label="Upload images"
                                                    />
                                                </label>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
                                                {faceImages.map((img, index) => (
                                                    <div key={index} className="relative group/image aspect-[3/4]">
                                                        <div className="w-full h-full rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 relative shadow-sm">
                                                            <Image
                                                                src={img}
                                                                alt={`Uploaded image ${index + 1}`}
                                                                fill
                                                                className="object-cover transition-transform duration-500 group-hover/image:scale-105"
                                                                sizes="(max-width: 768px) 50vw, 33vw"
                                                            />
                                                            {/* Number Badge */}
                                                            <div className="absolute top-2 left-2 bg-black/60 text-white px-2.5 py-0.5 rounded-full text-xs font-bold backdrop-blur-sm z-10">
                                                                {index + 1}
                                                            </div>
                                                            {/* Remove Button */}
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    e.stopPropagation();
                                                                    removeImage(index);
                                                                }}
                                                                className="absolute top-2 right-2 bg-red-500/90 hover:bg-red-600 text-white rounded-full p-1.5 opacity-0 group-hover/image:opacity-100 transition-all duration-200 hover:scale-110 shadow-sm z-10"
                                                            >
                                                                <X size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}

                                                {/* Add More Button (Grid Item) */}
                                                {faceImages.length < maxImages && (
                                                    <Popover>
                                                        <PopoverTrigger asChild>
                                                            <button
                                                                type="button"
                                                                className="relative aspect-[3/4] w-full rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400 bg-gray-50 dark:bg-gray-800/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-300 flex flex-col items-center justify-center gap-3 group/add"
                                                            >
                                                                <div className="p-3 bg-white dark:bg-gray-700 rounded-full shadow-sm group-hover/add:scale-110 transition-transform duration-300">
                                                                    <PlusIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                                                                </div>
                                                                <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">Add Image</span>
                                                            </button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className='w-80 p-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-2xl'>
                                                            <FormLabel className="text-gray-700 dark:text-gray-300 font-semibold block mb-4 text-lg">
                                                                Add More Images
                                                            </FormLabel>
                                                            <Input
                                                                type="file"
                                                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                                                multiple
                                                                disabled={faceImages.length >= maxImages}
                                                                onChange={(e) => {
                                                                    const files = Array.from(e.target.files || []);
                                                                    const remainingSlots = maxImages - faceImages.length;
                                                                    files.slice(0, remainingSlots).forEach(file => handleImageUpload(file));
                                                                }}
                                                                className="mb-4 text-base border-gray-300 dark:border-gray-600 rounded-lg"
                                                            />
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                                {faceImages.length}/{maxImages} images uploaded
                                                            </p>
                                                        </PopoverContent>
                                                    </Popover>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </FormControl>
                                {uploadErrors.length > 0 && (
                                    <div className="mt-2 space-y-1">
                                        {uploadErrors.map((error, index) => (
                                            <p key={index} className="text-sm font-medium text-red-500 dark:text-red-400">
                                                {error.message}
                                            </p>
                                        ))}
                                    </div>
                                )}
                                <FormMessage className="text-base text-red-500 dark:text-red-400" />
                            </FormItem>
                        )}
                    />
                )}
            </PopoverContent>
        </Popover>
    );
};
