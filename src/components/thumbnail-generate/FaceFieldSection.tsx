// Face field section component for thumbnail generation form

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { User, UploadCloud, X, Sparkles, AlertCircle } from 'lucide-react';
import { UseFormReturn } from 'react-hook-form';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    FormField,
    FormItem,
} from "@/components/ui/form";
import { FormData } from '@/lib/api/thumbnailGenerateApi';
import { InfoTooltip } from './FormOptions';

interface FaceFieldSectionProps {
    form: UseFormReturn<FormData>;
}

export const FaceFieldSection: React.FC<FaceFieldSectionProps> = ({ form }) => {
    const [faceImages, setFaceImages] = useState<string[]>([]);
    const [isDragOver, setIsDragOver] = useState(false);
    const [uploadErrors, setUploadErrors] = useState<string[]>([]);

    // Sync state with form
    useEffect(() => {
        if (faceImages.length > 0) {
            form.setValue("faceImages", faceImages, { shouldValidate: true });
        } else {
            form.setValue("faceImages", faceImages, { shouldValidate: false });
        }
    }, [faceImages, form]);

    const modelVersion = form.watch("modelVersion");
    const maxImages = modelVersion === "V2" ? 1 : modelVersion === "V2_Fast" ? 2 : 7;
    // Active state logic: Show dot if mode is not auto OR images are uploaded
    const isActive = form.watch("includePerson") !== "auto" || faceImages.length > 0;

    const handleFiles = (files: File[]) => {
        setUploadErrors([]);
        const newErrors: string[] = [];

        files.slice(0, maxImages - faceImages.length).forEach(file => {
            const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                newErrors.push(`${file.name}: Only JPG, PNG, WEBP allowed`);
                return;
            }
            if (file.size > 10 * 1024 * 1024) { // 10MB
                newErrors.push(`${file.name}: Too large (>10MB)`);
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => setFaceImages(prev => [...prev, e.target?.result as string]);
            reader.readAsDataURL(file);
        });

        if (newErrors.length > 0) setUploadErrors(newErrors);
    };

    return (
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
                    <User className="w-4 h-4" />
                    <span>Image</span>

                </button>
            </PopoverTrigger>

            <PopoverContent
                className="w-[90vw] md:w-96 p-0 bg-[#0F0F0F] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                align="start"
                sideOffset={8}
            >
                {/* 1. Header & Mode Switch */}
                <div className="p-5 border-b border-white/5">
                    <FormField
                        control={form.control}
                        name="includePerson"
                        render={({ field }) => (
                            <FormItem className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                                        Include Person
                                    </span>
                                    <InfoTooltip content="Auto: AI decides. Yes: Force person. No: Scenery only." />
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
                                        )
                                    })}
                                </div>
                            </FormItem>
                        )}
                    />
                </div>

                {/* 2. Upload Area */}
                <div className="p-5">
                    {modelVersion === "V1" ? (
                        <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg flex gap-3 items-start">
                            <Sparkles className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                            <div>
                                <h4 className="text-sm font-bold text-blue-200">Upgrade for Custom Faces</h4>
                                <p className="text-xs text-blue-300/70 mt-1 leading-relaxed">
                                    Switch to Model V2 or V3 in settings to upload your own reference images.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between px-1">
                                <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                                    Reference Images <span className="text-zinc-600">({faceImages.length}/{maxImages})</span>
                                </span>
                            </div>

                            {/* Drop Zone */}
                            {faceImages.length < maxImages && (
                                <div
                                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                                    onDragLeave={() => setIsDragOver(false)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setIsDragOver(false);
                                        handleFiles(Array.from(e.dataTransfer.files));
                                    }}
                                    className={`
                                        relative border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer group
                                        ${isDragOver
                                            ? 'border-purple-500/50 bg-purple-500/10'
                                            : 'border-white/10 bg-zinc-900/50 hover:bg-zinc-900 hover:border-white/20'
                                        }
                                    `}
                                >
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/jpeg, image/png, image/webp"
                                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                        onChange={(e) => e.target.files && handleFiles(Array.from(e.target.files))}
                                    />
                                    <div className="flex flex-col items-center gap-3">
                                        <div className={`p-2.5 rounded-xl transition-colors duration-300 ${isDragOver ? 'bg-purple-500/20 text-purple-300' : 'bg-white/5 text-zinc-500 group-hover:bg-white/10 group-hover:text-zinc-300'}`}>
                                            <UploadCloud className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-zinc-300 font-medium">Click or Drag to Upload</p>
                                            <p className="text-[10px] text-zinc-500 mt-1">JPG, PNG, WEBP • Max 10MB</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Image Grid with Numbers */}
                            {faceImages.length > 0 && (
                                <div className="grid grid-cols-3 gap-2">
                                    {faceImages.map((img, i) => (
                                        <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-white/10 group bg-zinc-900">
                                            <Image src={img} alt={`Face ${i + 1}`} fill className="object-cover" />

                                            {/* Number Badge (Top-Left) */}
                                            <div className="absolute top-1 left-1 z-10 flex h-5 w-5 items-center justify-center rounded-md bg-black/60 backdrop-blur-sm border border-white/10">
                                                <span className="text-[10px] font-bold text-white font-mono">{i + 1}</span>
                                            </div>

                                            {/* Delete Button (Top-Right) */}
                                            <button
                                                onClick={() => setFaceImages(prev => prev.filter((_, idx) => idx !== i))}
                                                className="absolute top-1 right-1 z-10 p-1 bg-black/60 backdrop-blur-sm rounded-md opacity-0 group-hover:opacity-100 transition-all border border-white/10 hover:bg-red-500/20 hover:border-red-500/50 hover:text-red-400"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Error Messages */}
                            {uploadErrors.length > 0 && (
                                <div className="space-y-1 mt-2">
                                    {uploadErrors.map((err, i) => (
                                        <div key={i} className="flex items-center gap-2 text-xs font-medium text-red-400 bg-red-500/10 border border-red-500/20 p-2 rounded-lg">
                                            <AlertCircle className="w-3 h-3 shrink-0" />
                                            {err}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
};