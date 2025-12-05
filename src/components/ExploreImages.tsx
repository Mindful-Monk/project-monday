"use client";

import React, { useEffect, useState, useMemo } from 'react';
import { AlertCircle, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

import { ImageData } from '@/types';
import { useDownload, useExploreImages } from '@/hooks/useExploreImages';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';
import ImageModal from './ImageModal';
import ImageCard from './ImageCard';
import MasonryGrid from './MasonryGrid';
import CategoryFilter from './CategoryFilter';

const ExploreImages: React.FC = () => {
    const {
        images,
        page,
        totalPages,
        loading,
        error,
        setPage,
        fetchImages,
        resetImages,
        setError
    } = useExploreImages();

    const { handleDownload } = useDownload();
    const [selectedImage, setSelectedImage] = useState<ImageData | null>(null);
    const { category } = useParams() || { category: 'all' };
    const router = useRouter();

    const { loaderRef } = useIntersectionObserver({
        loading,
        page,
        totalPages,
        onIntersect: () => setPage(prev => prev + 1)
    });

    // Handle category changes
    const handleCategoryClick = (cat: string) => {
        // Optional: Add a small delay or transition state here if needed
        router.push(`/explore/${cat}`);
    };

    // Initial fetch and category change handling
    useEffect(() => {
        resetImages();
        fetchImages(1, category as string);
    }, [category]);

    // Fetch new page when page changes
    useEffect(() => {
        if (page > 1) {
            fetchImages(page, category as string);
        }
    }, [page, fetchImages, category]);

    const memoizedImages = useMemo(() => images, [images]);

    const handleRetry = () => {
        setError(null);
        setPage(1);
        fetchImages(1, category as string);
    };

    // --- ERROR STATE (Glass Card) ---
    if (error && images.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] px-4">
                <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-8 flex flex-col items-center max-w-md text-center backdrop-blur-md">
                    <div className="p-4 bg-red-500/20 rounded-full mb-4">
                        <AlertCircle className="text-red-400 w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">System Error</h3>
                    <p className="text-red-200/80 mb-6">{error}</p>
                    <button
                        onClick={handleRetry}
                        className="flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-medium transition-all shadow-lg hover:shadow-red-500/20"
                    >
                        <RefreshCw className="w-4 h-4" /> Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full min-h-screen bg-black text-white">

            {/* --- 1. STICKY FILTER BAR --- */}
            <div className=" mx-auto w-full bg-black/80 backdrop-blur-xl transition-all duration-200">
                <div className="container mx-auto px-4 py-3 md:py-4">
                    <div className="flex items-center justify-between gap-4 overflow-x-auto scrollbar-hide">
                        <CategoryFilter
                            onCategoryClick={handleCategoryClick}
                            activeCategory={category as string}
                        />
                    </div>
                </div>
            </div>

            {/* --- 2. MAIN GALLERY --- */}
            <div className="container mx-auto px-4 py-8">

                {/* Empty State (No Images Found) */}
                {!loading && images.length === 0 && !error && (
                    <div className="flex flex-col items-center justify-center py-32 text-center opacity-60">
                        <Sparkles className="w-12 h-12 text-purple-500 mb-4 opacity-50" />
                        <p className="text-xl font-medium text-white">No creations found</p>
                        <p className="text-gray-500 text-sm mt-1">Be the first to generate something in this category.</p>
                    </div>
                )}

                {/* Masonry Grid */}
                <AnimatePresence mode='wait'>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <MasonryGrid>
                            {memoizedImages.map((image) => (
                                <ImageCard
                                    key={image._id}
                                    image={image}
                                    onImageClick={setSelectedImage}
                                    onDownload={handleDownload}
                                />
                            ))}
                        </MasonryGrid>
                    </motion.div>
                </AnimatePresence>

                {/* --- 3. LOADING STATE (Infinite Scroll) --- */}
                <div className="py-12 flex flex-col items-center justify-center w-full" ref={loaderRef}>
                    {loading && (
                        <div className="flex items-center gap-3 px-6 py-3 bg-zinc-900/50 border border-white/10 rounded-full backdrop-blur-md">
                            <Loader2 className="animate-spin text-purple-500 w-5 h-5" />
                            <span className="text-sm text-zinc-400 font-medium tracking-wide">Loading Inspiration...</span>
                        </div>
                    )}
                </div>

                {/* Error Toast at bottom of grid (if pagination fails) */}
                {error && images.length > 0 && (
                    <div className="text-center py-4">
                        <span className="text-red-400 bg-red-500/10 px-4 py-2 rounded-lg border border-red-500/20 text-sm">
                            {error}
                        </span>
                    </div>
                )}

                {/* --- 4. MODAL --- */}
                <AnimatePresence>
                    {selectedImage && (
                        <ImageModal
                            image={selectedImage}
                            isOpen={!!selectedImage}
                            onClose={() => setSelectedImage(null)}
                        />
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default ExploreImages;