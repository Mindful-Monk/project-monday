"use client";

import Link from 'next/link';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, GitBranch, ArrowDown, Sparkles, Pencil, Quote, CornerDownRight, GitCommit, ArrowRight, CheckCircle2, Crown } from 'lucide-react';
import ImagePopupGeneratedImage from '@/components/ImagePopupGeneratedImage';
import GeneratedImgBtns from '@/components/GeneratedImgBtns';
import { EditThumbnail } from '../EditThumbnail';
import { FormData } from '@/lib/api/thumbnailGenerateApi';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import { useToast } from '@/context/ToastContext';

import { UpgradePopup } from '../UpgradePopup';

interface GeneratedImageDisplayProps {
    isLoading: boolean;
    generatedCompressedImage: string;
    generatedOriginalImage: string;
    generatedImageData?: FormData;
}

interface TimelineNode {
    id: number;
    image: string;
    compressed: string;
    type: 'original' | 'edit' | 'enhance';
    prompt?: string;
    parentId?: number;        // ID of the image this was edited from
    parentLabel?: string;     // Name of the version this was edited from (e.g., "Original")
    versionLabel: string;     // Name of THIS version (e.g. "Edit #3")
}

export const GeneratedImageDisplay: React.FC<GeneratedImageDisplayProps> = ({
    isLoading,
    generatedCompressedImage,
    generatedOriginalImage,
    generatedImageData,
}) => {
    const [timeline, setTimeline] = useState<TimelineNode[]>([]);
    const [openEditIds, setOpenEditIds] = useState<number[]>([]);
    const [enhancingIds, setEnhancingIds] = useState<number[]>([]);
    const [showUpgrade, setShowUpgrade] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);
    const { data: session, update } = useSession();
    const toast = useToast();

    // ...

    // Initialize
    useEffect(() => {
        if (generatedOriginalImage && generatedCompressedImage) {
            const newId = Date.now();
            setTimeline([{
                id: newId,
                image: generatedOriginalImage,
                compressed: generatedCompressedImage,
                type: 'original',
                prompt: generatedImageData?.videoTitle || "Initial Generation",
                versionLabel: "Generated"
            }]);
            setOpenEditIds([newId]);
        }
    }, [generatedOriginalImage, generatedCompressedImage]);

    // Auto-Scroll
    useEffect(() => {
        if (timeline.length > 1) {
            bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [timeline.length]);

    const toggleEdit = (id: number) => {
        setOpenEditIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    async function imageUrlToBase64(imgUrl: string) {
        try {
            const response = await fetch(imgUrl);
            const blob = await response.blob();
            return new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        } catch (error) {
            console.error("Error converting image to base64:", error);
            return "";
        }
    }

    const handleEnhance = async (nodeId: number, imageUrl: string) => {
        const userPlan = session?.user?.subscriptionPlan || 'Basic';
        if (userPlan === 'Basic') {
            setShowUpgrade(true);
            return;
        }

        if (enhancingIds.includes(nodeId)) return;

        setEnhancingIds(prev => [...prev, nodeId]);

        try {
            const base64 = await imageUrlToBase64(imageUrl);
            if (!base64) throw new Error("Failed to process image");

            // 1. Enhance API
            const res = await axios.post('/api/enhanceImage', {
                data: { faceImage: base64 }
            });

            if (!res.data.success) throw new Error(res.data.message || "Enhancement failed");

            const uploadedImgUrl = res.data.res;

            // 2. Save DB
            const saveResponse = await axios.post('/api/saveEnhanceImgToDB', {
                uploadedImgUrl
            });

            if (!saveResponse.data.success) throw new Error("Failed to save history");

            await update(); // Refresh credits

            // 3. Update Timeline
            handleNewGeneration(uploadedImgUrl.originalImageUrl, nodeId, "Enhanced Version", 'enhance');

            toast.showSuccess("Image enhanced successfully!");

        } catch (error: any) {
            console.error(error);
            const message = axios.isAxiosError(error)
                ? error.response?.data?.message || error.message
                : 'Enhancement failed. Please try again.';
            toast.showError(message);
        } finally {
            setEnhancingIds(prev => prev.filter(id => id !== nodeId));
        }
    };

    // --- LOGIC FIX: TRACK PARENTAGE ---
    const handleNewGeneration = (newImageUrl: string, parentId: number, promptText: string, type: 'edit' | 'enhance' = 'edit') => {
        const newId = Date.now();

        setTimeline(prev => {
            // Find the parent to get its label
            const parentNode = prev.find(n => n.id === parentId);
            const parentName = parentNode ? parentNode.versionLabel : "Unknown";

            // Calculate edit count for labeling
            const count = prev.filter(n => n.type === type).length + 1;
            const label = type === 'enhance' ? `Enhanced #${count}` : `Edit #${count}`;

            return [...prev, {
                id: newId,
                image: newImageUrl,
                compressed: newImageUrl,
                type: type,
                prompt: promptText,
                parentId: parentId,
                parentLabel: parentName,
                versionLabel: label
            }];
        });

        // Close parent edit box, open new one
        setOpenEditIds(prev => prev.filter(id => id !== parentId));
        setOpenEditIds(prev => [...prev, newId]);
    };

    const scrollToNode = (nodeId: number) => {
        const element = document.getElementById(`node-${nodeId}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Optional: Add a temporary highlight effect
            element.classList.add('ring-2', 'ring-purple-500', 'ring-offset-2', 'ring-offset-black');
            setTimeout(() => {
                element.classList.remove('ring-2', 'ring-purple-500', 'ring-offset-2', 'ring-offset-black');
            }, 2000);
        }
    };

    if (isLoading || timeline.length === 0) return null;

    return (
        <section className='w-full py-16 flex flex-col items-center relative z-20 space-y-0'>

            {timeline.map((node, index) => {
                const isLast = index === timeline.length - 1;
                const isEditing = openEditIds.includes(node.id);
                const isOriginal = node.type === 'original';

                // CHECK: Is this node a direct child of the previous node in the list?
                // If index > 0, check if my parentId == previous node's ID
                const isDirectDescendant = index > 0 && node.parentId === timeline[index - 1].id;

                return (
                    <div
                        key={node.id}
                        id={`node-${node.id}`}
                        className="relative flex flex-col items-center w-full group/node transition-all duration-500"
                    >

                        {/* --- CONNECTOR LOGIC --- */}
                        {index > 0 ? (
                            isDirectDescendant ? (
                                // A. DIRECT FLOW (Straight Line)
                                <div className="h-16 w-0.5 bg-gradient-to-b from-purple-500/50 to-purple-500/10 relative">
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black border border-white/10 p-1 rounded-full text-purple-500 shadow-lg shadow-purple-900/20">
                                        <ArrowDown size={12} />
                                    </div>
                                </div>
                            ) : (
                                // B. BRANCH JUMP (New Branch Indicator)
                                <div className="h-24 w-full flex flex-col items-center justify-center relative">
                                    {/* Dotted separator to show "Time Jump" */}
                                    <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-white/10 w-full" />

                                    <button
                                        onClick={() => node.parentId && scrollToNode(node.parentId)}
                                        className="z-10 bg-zinc-900 border border-purple-500/30 px-4 py-1.5 rounded-full flex items-center gap-2 shadow-xl hover:scale-105 hover:border-purple-500/60 transition-all cursor-pointer group/branch-label"
                                    >
                                        <GitBranch className="w-3.5 h-3.5 text-purple-400" />
                                        <span className="text-xs text-gray-400 font-mono">
                                            Branched from <span className="text-purple-400 font-bold group-hover/branch-label:underline">{node.parentLabel}</span>
                                        </span>
                                    </button>
                                    <div className="h-8 w-0.5 bg-gradient-to-b from-purple-500/30 to-purple-500/10 mt-2" />
                                </div>
                            )
                        ) : null}

                        {/* --- NODE CONTENT --- */}
                        <div className="mb-4 z-10 flex flex-col items-center gap-2">
                            {/* Version Badge */}
                            <div className={`
                                flex items-center gap-2 px-3 py-1 rounded-full border backdrop-blur-md text-[10px] uppercase font-bold tracking-widest shadow-xl
                                ${isOriginal
                                    ? 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                                    : 'bg-zinc-800/80 border-white/10 text-gray-300'
                                }
                            `}>
                                {isOriginal ? '' : <GitCommit className="w-3 h-3" />}
                                <span>{node.versionLabel}</span>
                            </div>

                            {/* Prompt Context */}
                            {!isOriginal && node.type !== 'enhance' && node.prompt && (
                                <div className="max-w-md text-center text-xs text-gray-500 italic bg-black/40 px-4 py-2 rounded-xl border border-white/5 flex items-center gap-2">
                                    <Quote className="w-3 h-3 fill-current opacity-50" />
                                    <span className=" max-w-[300px]">{node.prompt}</span>
                                </div>
                            )}
                        </div>

                        {/* --- IMAGE CARD --- */}
                        <motion.div
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className="relative w-full aspect-[16/9] max-w-3xl mx-auto rounded-[24px] p-1.5 z-10 bg-gradient-to-b from-zinc-800/80 to-zinc-900/80 border border-white/10 backdrop-blur-xl shadow-2xl"
                        >
                            <div className="relative w-full h-full rounded-[20px] overflow-hidden bg-black shadow-inner">
                                <ImagePopupGeneratedImage
                                    thumbnailSrc={node.compressed}
                                    fullImageSrc={node.image}
                                    videoTitle={generatedImageData?.videoTitle || ''}
                                    downloadLink={node.image}
                                />
                            </div>
                        </motion.div>



                        {/* --- ACTION BAR --- */}
                        <div className="mt-4 mb-2 z-10 flex flex-col items-center gap-4 w-full max-w-3xl">
                            {/* <div className="bg-zinc-900/80 border border-white/10 w-full rounded-xl backdrop-blur-md shadow-lg"> */}
                            <div className="w-full">
                                <GeneratedImgBtns
                                    generatedOriginalImage={node.image}
                                    onEdit={() => toggleEdit(node.id)}
                                    onEnhance={() => handleEnhance(node.id, node.image)}
                                    isEnhancing={enhancingIds.includes(node.id)}
                                />
                            </div>

                            {/* Fork Button */}
                            {!isEditing && (
                                <button
                                    onClick={() => toggleEdit(node.id)}
                                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-purple-400 transition-colors py-2 group/btn"
                                >
                                    <CornerDownRight className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" />
                                    <span>Edit this thumbnail</span>
                                </button>
                            )}
                        </div>

                        {/* --- EDIT INPUT --- */}
                        <AnimatePresence>
                            {(isEditing || isLast) && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="w-full flex flex-col items-center relative overflow-visible"
                                >
                                    <div className="h-8 w-0.5 bg-gradient-to-b from-zinc-800 to-transparent" />
                                    <div className="relative w-full flex justify-center">
                                        <div className="relative w-full max-w-2xl">
                                            <EditThumbnail
                                                initialImage={node.image}
                                                onSuccess={(newImg, promptText) => handleNewGeneration(newImg, node.id, promptText, 'edit')}
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="h-12" />

                        {/* V3 Upsell if V1 */}
                        {isOriginal && generatedImageData?.modelVersion === "V1" && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                                className="mt-6 w-full max-w-2xl relative group"
                            >
                                {/* Animated Gradient Border */}
                                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 rounded-xl opacity-40 blur animate-tilt group-hover:opacity-75 transition duration-500"></div>

                                <div className="relative bg-[#0B0F17] border border-blue-500/30 rounded-xl p-5 md:p-6 overflow-hidden">

                                    {/* Background Texture */}
                                    <div className="absolute inset-0 bg-[url('/noise.png')] opacity-5 mix-blend-overlay"></div>
                                    <div className="absolute right-0 top-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                                    <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">

                                        {/* Left Side: Copy */}
                                        <div className="flex-1 text-center md:text-left space-y-3">
                                            <div className="flex items-center justify-center md:justify-start gap-2">
                                                {/* Badge - FIXED TYPO */}
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                                    <Crown className="w-3 h-3" /> Recommended
                                                </span>
                                            </div>

                                            <div className="space-y-1">
                                                <h3 className="text-xl font-bold text-white flex items-center justify-center md:justify-start gap-2">
                                                    Want Better Thubmails? <Sparkles className="w-5 h-5 text-indigo-400" />
                                                </h3>
                                                {/* POLISHED TEXT */}
                                                <p className="text-sm text-zinc-400">

                                                    You’re currently using <span className="text-zinc-200 font-medium">V1, our first model. It creates basic thumbnails and is free.</span> Upgrade to V3 for photorealistic visuals and viral styles.

                                                </p>
                                                {/* <p className="text-xs text-amber-500/80 font-medium bg-amber-500/5 px-2 py-1 rounded border border-amber-500/10 inline-block mt-1">
                                                    Note: You are using v1 free model and results will not be as expected.
                                                </p> */}
                                            </div>

                                            {/* Features List */}
                                            <div className="flex flex-wrap justify-center md:justify-start gap-x-6 gap-y-2 text-sm pt-1">
                                                {[
                                                    "Real Faces",
                                                    "Viral Styles",
                                                    "Current World Knowledge",
                                                    "Better Text Design",
                                                    "Upload Your Own Images"
                                                ].map((feature, i) => (
                                                    <div key={i} className="flex items-center gap-2 text-zinc-300">
                                                        <CheckCircle2 className="w-4 h-4 text-blue-500" />
                                                        <span>{feature}</span>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Link - FIXED UX */}
                                            <div className="pt-2 flex justify-center md:justify-start">
                                                <Link
                                                    href="/explore"
                                                    className="text-sm text-indigo-400 hover:text-indigo-300 font-medium hover:underline decoration-indigo-500/50 underline-offset-4 transition-all"
                                                >
                                                    View V3 Model Examples →
                                                </Link>
                                            </div>
                                        </div>

                                        {/* Right Side: CTA */}
                                        <div className="flex-shrink-0">
                                            <Link href="/pricing" className="flex items-center gap-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-900/40 px-5 py-3 rounded-lg transition-all transform group-hover:scale-105">
                                                Use V3 Model
                                                <Sparkles className="w-4 h-4 text-yellow-300" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>
                );
            })}
            <div ref={bottomRef} />

            <UpgradePopup
                isOpen={showUpgrade}
                onClose={() => setShowUpgrade(false)}
                title="Unlock Image Enhancer"
                description="Upscaling and enhancing thumbnails is available on Plus and Pro plans."
            />
        </section>
    );
};