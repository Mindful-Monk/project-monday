"use client";

import React, { useEffect, useState, useMemo, useLayoutEffect } from 'react';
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
import SkeletonGrid from './SkeletonGrid';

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

    // Sync column count here so SkeletonGrid and MasonryGrid always match
    const [columns, setColumns] = useState(3);
    useLayoutEffect(() => {
        const update = () => {
            const w = window.innerWidth;
            if (w < 640) setColumns(1);
            else setColumns(2);
        };
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    // True on the very first fetch (page 1, no images yet)
    const isInitialLoading = loading && images.length === 0;

    const { loaderRef } = useIntersectionObserver({
        loading,
        page,
        totalPages,
        onIntersect: () => setPage(prev => prev + 1)
    });

    const handleCategoryClick = (cat: string) => {
        router.push(`/explore/${cat}`);
    };

    useEffect(() => {
        resetImages();
        fetchImages(1, category as string);
    }, [category]);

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

    // --- ERROR STATE ---
    if (error && images.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] px-4">
                <div
                    style={{
                        background: 'rgba(239,68,68,0.08)',
                        border: '1px solid rgba(239,68,68,0.2)',
                        borderRadius: '24px',
                        padding: '2.5rem',
                        backdropFilter: 'blur(16px)',
                        WebkitBackdropFilter: 'blur(16px)',
                        maxWidth: '400px',
                        textAlign: 'center',
                    }}
                >
                    <div
                        style={{
                            display: 'inline-flex',
                            padding: '1rem',
                            borderRadius: '50%',
                            background: 'rgba(239,68,68,0.15)',
                            marginBottom: '1rem',
                        }}
                    >
                        <AlertCircle className="text-red-400 w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">System Error</h3>
                    <p style={{ color: 'rgba(252,165,165,0.8)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                        {error}
                    </p>
                    <button
                        onClick={handleRetry}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '10px 24px',
                            background: 'linear-gradient(135deg,#ef4444,#dc2626)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            boxShadow: '0 8px 24px rgba(239,68,68,0.3)',
                            transition: 'opacity 0.2s ease',
                        }}
                    >
                        <RefreshCw className="w-4 h-4" /> Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full min-h-screen" style={{ background: '#000' }}>

            {/* ── Sticky Filter Bar ── */}
            <div
                style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 30,
                    background: 'rgba(0,0,0,0.75)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}
            >
                <div
                    style={{
                        maxWidth: '1400px',
                        margin: '0 auto',
                        padding: '12px 16px',
                    }}
                >
                    <CategoryFilter
                        onCategoryClick={handleCategoryClick}
                        activeCategory={category as string}
                    />
                </div>
            </div>

            {/* ── Gallery ── */}
            <div
                style={{
                    maxWidth: '1400px',
                    margin: '0 auto',
                    padding: '28px 16px 80px',
                }}
            >
                {/* Empty State */}
                {!loading && images.length === 0 && !error && (
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '8rem 0',
                            textAlign: 'center',
                            opacity: 0.6,
                        }}
                    >
                        <Sparkles
                            style={{
                                width: '48px',
                                height: '48px',
                                color: '#8b5cf6',
                                marginBottom: '1rem',
                                opacity: 0.5,
                            }}
                        />
                        <p style={{ fontSize: '1.125rem', fontWeight: 600, color: 'white', marginBottom: '4px' }}>
                            No creations found
                        </p>
                        <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                            Be the first to generate something in this category.
                        </p>
                    </div>
                )}

                {/* ── Skeleton on first load ── */}
                {isInitialLoading && (
                    <SkeletonGrid count={columns * 4} columns={columns} />
                )}

                {/* Masonry grid */}
                {!isInitialLoading && (
                    <AnimatePresence mode="wait">
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        >
                            <MasonryGrid columns={columns}>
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
                )}

                {/* ── Infinite Scroll Loader (pagination only, not first load) ── */}
                <div
                    ref={loaderRef}
                    style={{
                        padding: '3rem 0',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    {loading && images.length > 0 && (
                        <div
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '10px 22px',
                                borderRadius: '9999px',
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(255,255,255,0.08)',
                                backdropFilter: 'blur(12px)',
                                WebkitBackdropFilter: 'blur(12px)',
                            }}
                        >
                            <Loader2
                                style={{
                                    width: '18px',
                                    height: '18px',
                                    color: '#8b5cf6',
                                    animation: 'spin 1s linear infinite',
                                }}
                            />
                            <span style={{ fontSize: '0.8125rem', color: '#9ca3af', fontWeight: 500, letterSpacing: '0.03em' }}>
                                Loading more…
                            </span>
                        </div>
                    )}
                </div>

                {/* Pagination error toast */}
                {error && images.length > 0 && (
                    <div style={{ textAlign: 'center', paddingBottom: '1rem' }}>
                        <span
                            style={{
                                display: 'inline-block',
                                padding: '8px 18px',
                                borderRadius: '10px',
                                background: 'rgba(239,68,68,0.1)',
                                border: '1px solid rgba(239,68,68,0.2)',
                                color: '#f87171',
                                fontSize: '0.85rem',
                            }}
                        >
                            {error}
                        </span>
                    </div>
                )}

                {/* Modal */}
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