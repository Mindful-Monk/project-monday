"use client";

import React, { useEffect, useState, useMemo, useLayoutEffect, useRef } from 'react';
import { AlertCircle, Loader2, RefreshCw, Sparkles, Search, X, SlidersHorizontal } from 'lucide-react';
import { useParams, useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

import { ImageData } from '@/types';
import { useExploreImages } from '@/hooks/useExploreImages';
import { useDownload } from '@/hooks/useDownload';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';
import ImageModal from './ImageModal';
import ImageCard from './ImageCard';
import MasonryGrid from './MasonryGrid';
import CategoryFilter from './CategoryFilter';
import SkeletonGrid from './SkeletonGrid';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const ExploreImages: React.FC<{ presentation?: 'gallery' | 'showcase' }> = ({ presentation = 'gallery' }) => {
    const isShowcase = presentation === 'showcase';
    const {
        images,
        page,
        totalPages,
        loading,
        error,
        setPage,
        fetchImages,
        resetImages,
        updateImageLike,
        setError
    } = useExploreImages();

    const { handleDownload } = useDownload();
    const [searchQuery, setSearchQuery] = useState('');
    const searchInput = useRef<HTMLInputElement>(null);
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
    const [modelVersion, setModelVersion] = useState('all');
    const [aspectRatio, setAspectRatio] = useState('all');
    const [includePerson, setIncludePerson] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [showFilterPanel, setShowFilterPanel] = useState(false);

    const filterOptions = useMemo(() => isShowcase ? undefined : ({
        modelVersion,
        aspectRatio,
        includePerson,
        sortBy
    }), [isShowcase, modelVersion, aspectRatio, includePerson, sortBy]);

    // Debounce search input to avoid spamming the database
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchQuery]);
    const [selectedImage, setSelectedImage] = useState<ImageData | null>(null);
    const params = useParams();
    const urlCategory = params?.category ? decodeURIComponent(params.category as string) : undefined;
    const [localCategory, setLocalCategory] = useState('all');
    const activeCategory = isShowcase ? localCategory : urlCategory || localCategory;
    const router = useRouter();
    const pathname = usePathname();
    const isExplorePage = pathname?.startsWith('/explore');

    // Sync column count here so SkeletonGrid and MasonryGrid always match
    const [columns, setColumns] = useState(3);
    useLayoutEffect(() => {
        const update = () => {
            const w = window.innerWidth;
            if (w < 640) setColumns(1);
            else if (w < 1024) setColumns(2);
            else setColumns(3);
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
        if (urlCategory && !isShowcase) {
            router.push(`/explore/${encodeURIComponent(cat)}`);
        } else {
            setLocalCategory(cat);
            setPage(1);
        }
    };

    const queryKey = JSON.stringify([activeCategory, debouncedSearchQuery, filterOptions]);
    const previousQuery = useRef(queryKey);
    useEffect(() => {
        if (previousQuery.current !== queryKey) {
            previousQuery.current = queryKey;
            resetImages();
            // Reset the page before requesting a newly selected set of filters.
            if (page !== 1) return;
        }
        void fetchImages(page, activeCategory, debouncedSearchQuery, filterOptions);
    }, [page, queryKey, activeCategory, debouncedSearchQuery, filterOptions, fetchImages, resetImages]);

    const handleRetry = () => {
        setError(null);
        setPage(1);
        fetchImages(1, activeCategory, debouncedSearchQuery, filterOptions);
    };

    // --- ERROR STATE ---
    if (error && images.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] px-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col items-center text-center max-w-md w-full p-8 rounded-3xl border border-red-500/20 bg-red-500/[0.02] backdrop-blur-xl shadow-2xl shadow-black/60"
                >
                    <div className="relative mb-5 flex items-center justify-center w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 shadow-inner">
                        <AlertCircle className="text-red-400 w-8 h-8" />
                        <div className="absolute inset-0 rounded-2xl bg-red-500/20 opacity-20 blur-md" />
                    </div>
                    <h3 className="text-base font-bold text-white mb-1.5 tracking-tight">System Error</h3>
                    <p className="text-xs text-red-300/80 leading-relaxed mb-6">
                        {error}
                    </p>
                    <button
                        onClick={handleRetry}
                        className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold rounded-xl text-xs shadow-lg shadow-red-600/25 transition-all duration-200 hover:shadow-red-600/30 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                    >
                        <RefreshCw className="w-3.5 h-3.5" /> Try Again
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="relative w-full min-h-screen bg-transparent">
            {/* Ambient background glows for depth */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
                <div className="absolute top-[10%] left-[5%] w-[450px] h-[450px] rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#6366F1] opacity-[0.02] blur-[120px]" />
                <div className="absolute top-[40%] right-[5%] w-[500px] h-[500px] rounded-full bg-gradient-to-br from-[#FF2D87] to-[#FF8FBE] opacity-[0.015] blur-[130px]" />
                <div className="absolute bottom-[20%] left-[8%] w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-[#8B5CF6] to-transparent opacity-[0.015] blur-[110px]" />
            </div>

            {isShowcase ? <div className="relative z-10 mx-auto grid max-w-[1400px] gap-5 px-4 pb-5 pt-4">
                <h2 className="text-center text-xl font-medium leading-snug tracking-tight text-white/45 sm:text-2xl">See what others are creating</h2>
                {debouncedSearchQuery && <p role="status" className="sr-only">Results for “{debouncedSearchQuery}”</p>}
                <nav aria-label="Showcase categories" className="min-w-0 overflow-hidden">
                    <CategoryFilter onCategoryClick={handleCategoryClick} activeCategory={activeCategory} centered leading={<Popover>
                    <PopoverTrigger asChild>
                        <button type="button" aria-label="Search showcase" title={searchQuery ? `Search: ${searchQuery}` : 'Search showcase'} className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/60 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400">
                            <Search size={17} aria-hidden="true" />
                            {searchQuery && <span aria-hidden="true" className="absolute right-0.5 top-0.5 size-2 rounded-full bg-pink-400 ring-2 ring-[#121214]" />}
                        </button>
                    </PopoverTrigger>
                    <PopoverContent align="end" sideOffset={8} collisionPadding={12} aria-label="Search showcase" className="w-[min(320px,calc(100vw-24px))] rounded-xl border-white/10 bg-[#161619] p-2 shadow-2xl">
                        <div className="relative">
                            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                            <input ref={searchInput} type="search" maxLength={200} aria-label="Search thumbnails" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder="Search thumbnails…" className="min-h-11 w-full rounded-lg border border-white/[0.08] bg-white/[0.03] pl-9 pr-10 text-base text-white outline-none placeholder:text-white/35 focus-visible:border-pink-400/50 [&::-webkit-search-cancel-button]:appearance-none" />
                            {searchQuery && <button type="button" aria-label="Clear search" onClick={() => { setSearchQuery(''); searchInput.current?.focus(); }} className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-lg text-white/45 hover:text-white focus-visible:outline-2 focus-visible:outline-pink-400"><X size={15} aria-hidden="true" /></button>}
                        </div>
                    </PopoverContent>
                </Popover>} />
                </nav>
            </div> : <div
                className={`sticky z-10 transition-all duration-300 ${isExplorePage ? 'top-[76px] md:top-[92px]' : 'top-0'}`}
                style={{
                    backdropFilter: 'blur(24px)',
                    WebkitBackdropFilter: 'blur(24px)',
                }}
            >
                <div
                    className="max-w-[1400px] mx-auto px-4 py-3 flex flex-col gap-3"
                >
                    {/* Main Row: Search, Divider, Categories, Filters Toggle */}
                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3.5 w-full">

                        {/* Search Bar & Mobile Filters Trigger */}
                        <div className="flex items-center gap-2.5 w-full md:w-64 flex-shrink-0">
                            <div className="relative flex-1">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 w-3.5 h-3.5" />
                                <input
                                    type="text"
                                    placeholder="Search creations..."
                                    maxLength={200}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-8 py-2 text-base font-medium rounded-full bg-white/[0.03] border border-white/[0.06] text-white placeholder-zinc-500 focus:outline-none focus:bg-white/[0.05] focus:border-[#FF2D87]/40 focus:ring-1 focus:ring-[#FF2D87]/20 transition-all duration-200"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer p-0.5 rounded-full hover:bg-white/10 flex items-center justify-center border-none bg-transparent"
                                        aria-label="Clear search"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </div>

                            {/* Mobile Filters Button */}
                            <button
                                onClick={() => setShowFilterPanel(!showFilterPanel)}
                                className={`flex md:hidden items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full border transition-all duration-200 cursor-pointer flex-shrink-0 ${showFilterPanel
                                    ? 'bg-[#FF2D87]/10 border-[#FF2D87]/30 text-[#FF8FBE]'
                                    : 'bg-white/[0.03] border-white/[0.06] text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                                    }`}
                            >
                                <SlidersHorizontal size={13} />
                                <span>Filters</span>
                            </button>
                        </div>

                        {/* Vertical Divider (Desktop Only) */}
                        <div className="hidden md:block h-5 w-px bg-white/[0.08] flex-shrink-0" />

                        {/* Category Chips (Horizontal Scrollable) */}
                        <div className="w-full md:flex-1 overflow-x-auto scrollbar-hide min-w-0">
                            <CategoryFilter
                                onCategoryClick={handleCategoryClick}
                                activeCategory={activeCategory}
                            />
                        </div>

                        {/* Desktop Filters Button */}
                        <button
                            onClick={() => setShowFilterPanel(!showFilterPanel)}
                            className={`hidden md:flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full border transition-all duration-200 cursor-pointer flex-shrink-0 ${showFilterPanel
                                ? 'bg-[#FF2D87]/10 border-[#FF2D87]/30 text-[#FF8FBE]'
                                : 'bg-white/[0.03] border-white/[0.06] text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                                }`}
                        >
                            <SlidersHorizontal size={13} />
                            <span>Filters</span>
                        </button>
                    </div>

                    {/* Advanced Filter Panel */}
                    <AnimatePresence>
                        {showFilterPanel && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                                className="w-full border border-white/[0.06] bg-white/[0.02] backdrop-blur-xl rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs relative z-10"
                            >
                                {/* Sort By */}
                                <div className="space-y-1.5">
                                    <label className="text-zinc-500 font-bold uppercase tracking-wider text-xs">Sort By</label>
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        className="w-full bg-[#0d0d12]/95 border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-zinc-300 focus:outline-none focus:border-[#FF2D87]/40 cursor-pointer"
                                    >
                                        <option value="newest">Newest First</option>
                                        <option value="oldest">Oldest First</option>
                                    </select>
                                </div>

                                {/* Model Version */}
                                <div className="space-y-1.5">
                                    <label className="text-zinc-500 font-bold uppercase tracking-wider text-xs">Model Version</label>
                                    <select
                                        value={modelVersion}
                                        onChange={(e) => setModelVersion(e.target.value)}
                                        className="w-full bg-[#0d0d12]/95 border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-zinc-300 focus:outline-none focus:border-[#FF2D87]/40 cursor-pointer"
                                    >
                                        <option value="all">All Models</option>
                                        <option value="V4">V4</option>
                                        <option value="V4_mini">V4 Fast</option>
                                        <option value="V3">V3</option>
                                        <option value="V2">V2</option>
                                        <option value="V2_Fast">V2 Fast</option>
                                        <option value="V1">V1</option>
                                    </select>
                                </div>

                                {/* Aspect Ratio */}
                                <div className="space-y-1.5">
                                    <label className="text-zinc-500 font-bold uppercase tracking-wider text-xs">Aspect Ratio</label>
                                    <select
                                        value={aspectRatio}
                                        onChange={(e) => setAspectRatio(e.target.value)}
                                        className="w-full bg-[#0d0d12]/95 border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-zinc-300 focus:outline-none focus:border-[#FF2D87]/40 cursor-pointer"
                                    >
                                        <option value="all">All Ratios</option>
                                        <option value="16:9">16:9 Landscape</option>
                                        <option value="9:16">9:16 Portrait</option>
                                        <option value="1:1">1:1 Square</option>
                                    </select>
                                </div>

                                {/* Include Person */}
                                <div className="space-y-1.5">
                                    <label className="text-zinc-500 font-bold uppercase tracking-wider text-xs">Contains Person</label>
                                    <select
                                        value={includePerson}
                                        onChange={(e) => setIncludePerson(e.target.value)}
                                        className="w-full bg-[#0d0d12]/95 border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-zinc-300 focus:outline-none focus:border-[#FF2D87]/40 cursor-pointer"
                                    >
                                        <option value="all">Any</option>
                                        <option value="yes">Yes</option>
                                        <option value="no">No</option>
                                        <option value="auto">Auto</option>
                                    </select>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>}

            {/* ── Gallery ── */}
            <div
                className="relative z-10"
                style={{
                    maxWidth: '1400px',
                    margin: '0 auto',
                    padding: isShowcase ? '0 16px 80px' : '28px 16px 80px',
                }}
            >
                {/* Subtle disclaimer in the top-right corner */}
                {/* <div className="flex justify-end mb-4 -mt-3 pr-1 relative z-10">
                    <span className="text-sm text-zinc-600 font-medium tracking-tight select-none">
                        *Only thumbnails created under the Free Plan are visible
                    </span>
                </div> */}
                {/* --- EMPTY SEARCH STATE --- */}
                {!loading && images.length === 0 && searchQuery !== "" && (
                    <div className="flex flex-col items-center justify-center min-h-[40vh] text-center px-4 py-12 relative z-10">
                        <div className="w-16 h-16 rounded-2xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-center mb-4 text-zinc-500 shadow-inner">
                            <Search size={24} />
                        </div>
                        <h3 className="text-zinc-200 font-bold text-base mb-1 tracking-tight">No creations found</h3>
                        <p className="text-zinc-400 text-xs max-w-xs leading-relaxed">
                            We couldn't find any thumbnails matching "{debouncedSearchQuery}". {isShowcase ? 'Try another keyword or clear your search.' : 'Try a different keyword or category.'}
                        </p>
                    </div>
                )}
                {/* Empty State */}
                {!loading && images.length === 0 && !error && searchQuery === "" && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        className="flex flex-col items-center justify-center text-center py-20 px-6 max-w-md mx-auto my-12 rounded-3xl border border-white/[0.06] bg-[#121214]/40 backdrop-blur-xl shadow-2xl shadow-black/50"
                    >
                        <div className="relative mb-5 flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#8B5CF6]/10 to-[#FF2D87]/10 border border-white/[0.08] shadow-inner">
                            <Sparkles className="w-8 h-8 text-[#FF2D87]" />
                            {/* Inner icon glow */}
                            <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-[#8B5CF6] to-[#FF2D87] opacity-[0.15] blur-md" />
                        </div>
                        <h4 className="text-base font-bold text-white mb-1.5 tracking-tight">
                            No Creations Found
                        </h4>
                        <p className="text-xs text-white/40 leading-relaxed">
                            {isShowcase ? 'Showcase thumbnails will appear here. Start with your video title above to create your own.' : 'Be the first to generate something in this category. Choose a style above and hit generate to start.'}
                        </p>
                    </motion.div>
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
                    {images.map((image) => (
                                    <ImageCard
                                        key={image._id}
                                        image={image}
                                        onImageClick={setSelectedImage}
                                        onDownload={handleDownload}
                                        onLikeChange={(id, liked, likeCount) =>
                                            updateImageLike(id, liked, likeCount)
                                        }
                                    />
                                ))}
                            </MasonryGrid>
                        </motion.div>
                    </AnimatePresence>
                )}

                {/* ── Infinite Scroll Loader (pagination only, not first load) ── */}
                <div
                    ref={loaderRef}
                    className="py-12 flex flex-col items-center justify-center"
                >
                    {loading && images.length > 0 && (
                        <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#121214]/50 border border-white/[0.06] backdrop-blur-xl shadow-lg shadow-black/20">
                            <Loader2 className="w-4 h-4 text-[#FF2D87] animate-spin" />
                            <span className="text-xs font-medium text-white/50 tracking-wider uppercase">
                                Loading more creations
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
                                fontSize: 'var(--text-sm)',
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
                            onLikeChange={(id, liked, likeCount) =>
                                updateImageLike(id, liked, likeCount)
                            }
                        />
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default ExploreImages;
