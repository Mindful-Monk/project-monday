import React from 'react';
import { motion } from 'framer-motion';
import ImagePopupGeneratedImage from '@/components/ImagePopupGeneratedImage';
import GeneratedImgBtns from '@/components/GeneratedImgBtns';

interface ImageDisplayCardProps {
    imageSrc: string;
    originalImageSrc: string;
    videoTitle: string;
    aspectRatio?: string;
    className?: string;
}

export const ImageDisplayCard: React.FC<ImageDisplayCardProps> = ({
    imageSrc,
    originalImageSrc,
    videoTitle,
    aspectRatio,
    className
}) => {
    // Aspect Ratio Logic
    const getAspectRatioClass = (ratio?: string) => {
        switch (ratio) {
            case '1:1': return 'aspect-square max-w-[600px]';
            case '9:16': return 'aspect-[9/16] max-w-[400px]';
            default: return 'aspect-[16/9] w-full'; // Standard Landscape
        }
    };

    return (
        <div className={`w-full flex flex-col items-center ${className}`}>
            <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                    type: "spring",
                    stiffness: 100,
                    damping: 20,
                    delay: 0.1
                }}
                className={`
                    relative w-full ${getAspectRatioClass(aspectRatio)}
                    max-w-2xl mx-auto rounded-[32px] p-1.5
                    bg-gradient-to-b from-white/10 to-white/5 
                    backdrop-blur-2xl shadow-2xl
                `}
            >
                {/* 1. Ambient Glow */}
                <div className="absolute -inset-10 bg-gradient-to-r from-purple-600/30 via-blue-600/30 to-purple-600/30 blur-[80px] -z-10 rounded-full opacity-60 animate-pulse-slow" />

                {/* 3. Image Container */}
                <div className="relative w-full h-full rounded-[28px] overflow-hidden bg-black border border-white/5 shadow-inner">
                    <ImagePopupGeneratedImage
                        thumbnailSrc={imageSrc}
                        fullImageSrc={imageSrc}
                        videoTitle={videoTitle}
                        downloadLink={originalImageSrc}
                    />

                    {/* 4. Flash Effect */}
                    <motion.div
                        className="absolute inset-0 bg-white z-20 pointer-events-none mix-blend-overlay"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                    />

                    {/* 5. Subtle Grain Overlay */}
                    <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.03] pointer-events-none z-10 mix-blend-overlay" />
                </div>
            </motion.div>

            {/* --- ACTION BAR --- */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="mt-3 w-full max-w-2xl"
            >
                <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-2 backdrop-blur-md">
                    <GeneratedImgBtns generatedOriginalImage={originalImageSrc} />
                </div>
            </motion.div>
        </div>
    );
};
