// Generated image display component

import React from 'react';
import { motion } from 'framer-motion';
import ImagePopupGeneratedImage from '@/components/ImagePopupGeneratedImage';
import GeneratedImgBtns from '@/components/GeneratedImgBtns';
import { FormData } from '@/lib/api/thumbnailGenerateApi';

interface GeneratedImageDisplayProps {
    isLoading: boolean;
    generatedCompressedImage: string;
    generatedOriginalImage: string;
    generatedImageData?: FormData;
}

export const GeneratedImageDisplay: React.FC<GeneratedImageDisplayProps> = ({
    isLoading,
    generatedCompressedImage,
    generatedOriginalImage,
    generatedImageData,
}) => {
    if (isLoading || !generatedCompressedImage || generatedCompressedImage.length <= 1) {
        return null;
    }

    return (
        <div className='my-16 flex items-center justify-center'>
            <div className='w-full flex flex-col items-center max-w-2xl'>
                <motion.div
                    initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    transition={{
                        duration: 0.8,
                        ease: [0.22, 1, 0.36, 1], // Custom easeOutQuint
                        delay: 0.2
                    }}
                    className={`relative group items-center ${generatedImageData?.aspectRatio === '1:1'
                        ? 'aspect-square'
                        : generatedImageData?.aspectRatio === '9:16'
                            ? 'aspect-[9/16] h-[60vh]'
                            : 'aspect-[16/9]'
                        } rounded-3xl overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-300`}
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-300 -z-10"></div>

                    <ImagePopupGeneratedImage
                        thumbnailSrc={generatedCompressedImage}
                        fullImageSrc={generatedCompressedImage}
                        videoTitle={generatedImageData?.videoTitle || ''}
                        downloadLink={generatedOriginalImage}
                    />

                    {/* Flash effect on reveal */}
                    <motion.div
                        className="absolute inset-0 bg-white pointer-events-none"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                >
                    <GeneratedImgBtns generatedOriginalImage={generatedOriginalImage} />
                </motion.div>
            </div>
        </div>
    );
};
