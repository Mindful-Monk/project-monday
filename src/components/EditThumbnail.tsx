"use client";

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Loader2, UploadCloud, Sparkle, AlertCircle } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSession } from 'next-auth/react';
import { useToast } from '@/context/ToastContext';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form";
import { InsufficientCreditsMessage } from '@/components/InsufficientCreditsMessage';
import { SubscriptionExpiredMessage } from '@/components/SubscriptionExpiredMessage';
import { useEditJob } from '@/hooks/useEditJob';
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation';


// --- Schema ---
const formSchema = z.object({
    textPrompt: z.string().min(1, "Prompt is required"),
    images: z
        .array(z.string())
        .max(7, "You can upload up to 7 images"),
});

// --- Props Interface ---
interface EditThumbnailProps {
    initialImage: string;
    onSuccess: (newImage: string, promptText: string) => void;
}

export const EditThumbnail = ({ initialImage, onSuccess }: EditThumbnailProps) => {
    // UI state
    const [uploadedImages, setUploadedImages] = useState<string[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [showCreditMessage, setShowCreditMessage] = useState(false);
    const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false)

    // Refs & Hooks
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { data: session, status } = useSession();
    const toast = useToast();

    // Config
    const IMAGE_GENERATION_COST = "1";

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            textPrompt: "",
            images: [],
        },
    });

    // Shared edit hook — handles API call, polling, progress, errors
    const { isLoading, progress, errorInfo, resetError, submitEdit } = useEditJob({
        onSuccess: (imageUrl, promptText) => {
            onSuccess(imageUrl, promptText);
            toast.showSuccess("Image edited successfully!");
            form.reset();
            setUploadedImages([]);
        },
        onError: (message) => {
            toast.showError(message);
        },
    });

    // Sync state with React Hook Form
    useEffect(() => {
        form.setValue("images", uploadedImages, { shouldValidate: true });
    }, [uploadedImages, form]);


    // --- File Processing ---
    const processFiles = useCallback((files: File[]) => {
        if (files.length + uploadedImages.length > 7) {
            toast.showError("Maximum 7 images allowed");
            return;
        }

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

        files.forEach(file => {
            if (!allowedTypes.includes(file.type)) {
                toast.showError(`Invalid file type: ${file.name}`);
                return;
            }
            if (file.size > 10 * 1024 * 1024) {
                toast.showError(`${file.name} is too large. Max 10MB.`);
                return;
            }

            // Use Object URL instead of base64 — avoids multi-MB strings in React state
            const objectUrl = URL.createObjectURL(file);
            setUploadedImages(prev => [...prev, objectUrl]);
        });
    }, [uploadedImages, toast]);

    // --- Event Handlers ---
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) processFiles(Array.from(e.target.files));
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files?.length > 0) {
            processFiles(Array.from(e.dataTransfer.files));
        }
    };

    const removeImage = (index: number) => {
        setUploadedImages(prev => {
            const url = prev[index];
            if (url.startsWith('blob:')) URL.revokeObjectURL(url);
            return prev.filter((_, i) => i !== index);
        });
    };

    // Revoke all Object URLs on unmount to prevent memory leaks
    useEffect(() => {
        return () => {
            // eslint-disable-next-line react-hooks/exhaustive-deps
            uploadedImages.forEach(url => {
                if (url.startsWith('blob:')) URL.revokeObjectURL(url);
            });
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Helper: convert blob URL to base64 for API submission
    const blobUrlToBase64 = async (url: string): Promise<string> => {
        if (!url.startsWith('blob:')) return url;
        const response = await fetch(url);
        const blob = await response.blob();
        return new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
        });
    };

    // --- Submit Handling ---
    async function onSubmit(data: z.infer<typeof formSchema>) {
        if (status !== "authenticated") {
            toast.showError("Please sign in to edit images");
            return;
        }

        if (session?.user.subscriptionStatus === 'expired') {
            setShowSubscriptionMessage(true)
            return
        }
        const totalCredits = (session?.user.credits || 0) + (session?.user.subscriptionCredits || 0);
        if (totalCredits < parseInt(IMAGE_GENERATION_COST)) {
            setShowCreditMessage(true)
            return
        }

        setShowCreditMessage(false);

        // Convert blob URLs to base64 only at submission time
        const base64Images = await Promise.all(uploadedImages.map(blobUrlToBase64));
        await submitEdit(data.textPrompt, base64Images, initialImage);
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-2xl relative z-30">
                <div
                    className="w-full"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >
                    <div className="relative group">

                        {/* 1. Ambient Glow (Active on Drag or Hover) */}
                        <div className={`
                            absolute -inset-0.5 bg-linear-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 
                            rounded-[24px] blur opacity-50 transition duration-500
                            ${isDragging ? 'opacity-100 scale-[1.02]' : 'group-hover:opacity-100'}
                        `} />

                        {/* 2. Main Container */}
                        <div className="relative bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-[20px] shadow-2xl flex flex-col transition-all overflow-hidden">

                            {/* --- DRAG & DROP OVERLAY --- */}
                            <AnimatePresence>
                                {isDragging && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute inset-0 z-50 bg-zinc-900/95 backdrop-blur-md flex flex-col items-center justify-center rounded-[18px] border-2 border-dashed border-purple-500/50"
                                    >
                                        <div className="p-4 rounded-full bg-purple-500/20 mb-3 animate-bounce">
                                            <UploadCloud className="w-8 h-8 text-purple-400" />
                                        </div>
                                        <p className="text-white font-bold text-lg">Drop images here</p>
                                        <p className="text-gray-400 text-sm">to add to context</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* A. Image Preview Area (Collapsible) */}
                            <AnimatePresence>
                                {uploadedImages.length > 0 && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0, marginBottom: 0 }}
                                        animate={{ height: 'auto', opacity: 1, marginBottom: 8 }}
                                        exit={{ height: 0, opacity: 0, marginBottom: 0 }}
                                        className="px-2 pt-2"
                                    >
                                        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                                            {uploadedImages.map((img, idx) => (
                                                <div key={idx} className="relative w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden border border-white/10 group/img">
                                                    <Image src={img} alt="Upload" fill sizes="48px" className="object-cover" />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeImage(idx)}
                                                        className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity"
                                                    >
                                                        <X className="w-4 h-4 text-white" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* B. Input Area */}
                            <div className="relative">
                                <FormField
                                    control={form.control}
                                    name="textPrompt"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <Textarea
                                                    {...field}
                                                    placeholder="Make changes... (e.g. 'Add a neon glow', 'Make it cinematic')"
                                                    className="
                                                        w-full min-h-[50px] max-h-[120px] resize-none 
                                                        bg-transparent border-none focus-visible:ring-0 
                                                        text-sm md:text-base text-white placeholder:text-gray-500 
                                                        py-3 px-4 pb-12
                                                    "
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' && !e.shiftKey) {
                                                            e.preventDefault();
                                                            form.handleSubmit(onSubmit)();
                                                        }
                                                    }}
                                                />
                                            </FormControl>
                                            <FormMessage className="px-4 text-xs text-red-400 absolute bottom-12" />
                                        </FormItem>
                                    )}
                                />

                                {/* C. Bottom Toolbar */}
                                <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center">

                                    {/* Left: Attachments */}
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            className="hidden"
                                            multiple
                                            accept="image/png, image/jpeg, image/webp"
                                            onChange={handleFileSelect}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                                            title="Upload Reference Image"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Right: Submit Button */}
                                    <button
                                        type="submit"
                                        disabled={isLoading || !form.watch("textPrompt")}
                                        className={`
                                            flex items-center gap-2 px-4 py-1.5 rounded-xl font-bold text-sm transition-all
                                            ${isLoading || !form.watch("textPrompt")
                                                ? 'bg-zinc-800 text-gray-600 cursor-not-allowed'
                                                : 'bg-white text-black hover:scale-105 hover:shadow-lg shadow-purple-500/20'
                                            }
                                        `}
                                    >
                                        {isLoading ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            'Edit'
                                        )}
                                        <div className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${isLoading ? 'bg-black/5' : 'bg-black/10 text-black'}`}>
                                            <Sparkle className="w-3 h-3 fill-current" /> {IMAGE_GENERATION_COST}
                                        </div>
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </form>
            <InsufficientCreditsMessage isOpen={showCreditMessage} onClose={() => setShowCreditMessage(false)} />
            <SubscriptionExpiredMessage isOpen={showSubscriptionMessage} onClose={() => setShowSubscriptionMessage(false)} />
            {/* Generation animation — matches EditTabContent */}
            <AnimatePresence>
                {isLoading && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-4"
                    >
                        <GeneratingImageAnimation
                            loading={isLoading}
                            aspectRatio="16:9"
                            progress={progress}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
            {/* Error display — shown inline so the user doesn't miss it */}
            <AnimatePresence>
                {!isLoading && errorInfo && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-3"
                    >
                        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm">
                            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                            <p className="text-red-300 flex-1">{errorInfo.message}</p>
                            <div className="flex items-center gap-2 shrink-0">
                                {errorInfo.canRetry && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            resetError();
                                            form.handleSubmit(onSubmit)();
                                        }}
                                        className="text-xs font-medium text-red-300 hover:text-white px-2 py-1 rounded-lg hover:bg-white/10 transition-colors"
                                    >
                                        Retry
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={resetError}
                                    className="text-red-400/60 hover:text-red-300 transition-colors"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Form>
    );
};