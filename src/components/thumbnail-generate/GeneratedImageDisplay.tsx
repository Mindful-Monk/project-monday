"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, GitBranch, ArrowDown, Sparkles, Pencil, Quote, CornerDownRight, GitCommit } from 'lucide-react';
import ImagePopupGeneratedImage from '@/components/ImagePopupGeneratedImage';
import GeneratedImgBtns from '@/components/GeneratedImgBtns';
import { EditThumbnail } from '../EditThumbnail';
import { FormData } from '@/lib/api/thumbnailGenerateApi';
import { useSession } from 'next-auth/react';
import { useToast } from '@/context/ToastContext';
import { UpgradePopup } from '../UpgradePopup';
import { useEnhanceJob } from '@/hooks/useEnhanceJob';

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
    const [showUpgrade, setShowUpgrade] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);
    const { data: session } = useSession();
    const toast = useToast();

    // Shared enhance hook — uses contextId to track which node is being enhanced
    const { isEnhancing, submitEnhance } = useEnhanceJob({
        onSuccess: (imageUrl, contextId) => {
            if (contextId) {
                const nodeId = parseInt(contextId, 10);
                handleNewGeneration(imageUrl, nodeId, "Enhanced Version", 'enhance');
            }
            toast.showSuccess("Image enhanced successfully!");
        },
        onError: (message) => {
            toast.showError(message);
        },
    });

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
        setOpenEditIds(prev => prev.includes(id) ? [] : [id]);
    };

    const handleEnhance = (nodeId: number, imageUrl: string) => {
        const userPlan = session?.user?.subscriptionPlan || 'Basic';
        if (userPlan === 'Basic') {
            setShowUpgrade(true);
            return;
        }
        // Use the shared hook — contextId is the stringified nodeId
        submitEnhance(imageUrl, String(nodeId));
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
            element.classList.add('ring-2', 'ring-[#FF2D87]', 'ring-offset-2', 'ring-offset-black');
            setTimeout(() => {
                element.classList.remove('ring-2', 'ring-[#FF2D87]', 'ring-offset-2', 'ring-offset-black');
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
                                <div className="h-16 w-0.5 bg-linear-to-b from-[#FF2D87]/50 to-[#FF2D87]/10 relative">
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black border border-white/10 p-1 rounded-full text-[#FF2D87] shadow-lg shadow-[#FF2D87]/20">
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
                                        className="z-10 bg-zinc-900 border border-[#FF2D87]/30 px-4 py-1.5 rounded-full flex items-center gap-2 shadow-xl hover:scale-105 hover:border-[#FF2D87]/60 transition-all cursor-pointer group/branch-label"
                                    >
                                        <GitBranch className="w-3.5 h-3.5 text-[#FF2D87]" />
                                        <span className="text-xs text-gray-400 font-mono">
                                            Branched from <span className="text-[#FF2D87] font-bold group-hover/branch-label:underline">{node.parentLabel}</span>
                                        </span>
                                    </button>
                                    <div className="h-8 w-0.5 bg-linear-to-b from-[#FF2D87]/30 to-[#FF2D87]/10 mt-2" />
                                </div>
                            )
                        ) : null}

                        {/* --- NODE CONTENT --- */}
                        <div className="mb-4 z-10 flex flex-col items-center gap-2">
                            {/* Version Badge */}
                            <div className={`
                                flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] uppercase font-bold tracking-widest shadow-xl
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
                            className="relative w-full aspect-[16/9] max-w-4xl mx-auto rounded-[24px] p-1.5 z-10 bg-linear-to-b from-zinc-800 to-zinc-900 border border-white/10 shadow-2xl"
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

                        {/* Stunning Premium V4 Upgrade Banner */}
                        {(session?.user?.subscriptionPlan === 'Free' || !session?.user?.subscriptionPlan) && timeline.length > 0 && (
                            <div className="relative mt-8 mb-6 overflow-hidden rounded-2xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-md p-6 max-w-xl mx-auto z-10 transition-all duration-300 hover:border-[#FF2D87]/30 hover:shadow-[0_0_30px_rgba(255,45,135,0.1)] group">
                                {/* Glowing gradient aura in background */}
                                <div className="absolute -right-10 -top-10 w-32 h-32 bg-[#FF2D87]/10 rounded-full blur-3xl pointer-events-none group-hover:bg-[#FF2D87]/20 transition-all duration-500" />
                                <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-[#FF2D87]/5 rounded-full blur-3xl pointer-events-none" />

                                <div className="flex flex-col md:flex-row items-center gap-4 relative z-10">
                                    {/* Hexagonal / Circular Icon Badge */}
                                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF2D87] to-[#FF8FBE] flex items-center justify-center shadow-[0_4px_20px_rgba(255,45,135,0.4)] animate-pulse">
                                        <Sparkles className="w-5 h-5 text-white" />
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 text-center md:text-left space-y-1">
                                        <h4 className="text-sm font-bold text-white tracking-wide">
                                            {/* Get <span className="bg-gradient-to-r from-[#FF2D87] to-[#FF8FBE] bg-clip-text text-transparent">Better </span> */}
                                            Get Better Thumbnails
                                        </h4>
                                        <p className="text-[11px] md:text-xs text-zinc-400 leading-relaxed">
                                            Use our best model V4 for ultra-realistic faces, web search, richer details, and higher-quality thumbnails.
                                        </p>
                                    </div>

                                    {/* Interactive CTA Link */}
                                    <a
                                        href="/pricing"
                                        className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[11px] font-bold text-white uppercase tracking-wider transition-all duration-200 hover:bg-[#FF2D87] hover:border-[#FF2D87] hover:shadow-[0_0_15px_rgba(255,45,135,0.4)]"
                                    >
                                        <span>Upgrade</span>
                                    </a>
                                </div>
                            </div>
                        )}




                        {/* --- ACTION BAR --- */}
                        <div className="mt-4 mb-2 z-10 flex flex-col items-center gap-4 w-full max-w-3xl">
                            {/* <div className="bg-zinc-900/80 border border-white/10 w-full rounded-xl backdrop-blur-md shadow-lg"> */}
                            <div className="w-full">
                                <GeneratedImgBtns
                                    generatedOriginalImage={node.image}
                                    onEdit={() => toggleEdit(node.id)}
                                    onEnhance={() => handleEnhance(node.id, node.image)}
                                    isEnhancing={isEnhancing(String(node.id))}
                                />
                            </div>

                            {/* Fork Button */}
                            {!isEditing && (
                                <button
                                    onClick={() => toggleEdit(node.id)}
                                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#FF2D87] transition-colors py-2 group/btn"
                                >
                                    <CornerDownRight className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" />
                                    <span>Edit this thumbnail</span>
                                </button>
                            )}
                        </div>

                        {/* --- EDIT INPUT --- */}
                        <AnimatePresence>
                            {(isEditing || (isLast && openEditIds.length === 0)) && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="w-full flex flex-col items-center relative overflow-visible"
                                >
                                    <div className="h-8 w-0.5 bg-linear-to-b from-zinc-800 to-transparent" />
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