'use client'
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { X, AlertCircle, Loader2, Sparkles, Search, ChevronDown } from 'lucide-react';
import ImageModal from './ImageModal';
import { ImageData } from '@/types';
import MasonryGrid from './MasonryGrid';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';
import OptimizedImage from './OptimizedImage';
import ImageCard from './ImageCard';
import { useDownload } from '@/hooks/useExploreImages';

interface Pagination {
    currentPage: number;
    totalPages: number;
    totalItems: number;
}

interface ApiResponse {
    message: string;
    success: boolean;
    data: ImageData[];
    pagination: Pagination;
}

// Main Component
const MyMedia: React.FC = () => {
    const [images, setImages] = useState<ImageData[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedImage, setSelectedImage] = useState<ImageData | null>(null);
    const observerRef = useRef<IntersectionObserver | null>(null);

    const { handleDownload } = useDownload();

    const { loaderRef } = useIntersectionObserver({
        loading,
        page,
        totalPages,
        onIntersect: () => setPage(prev => prev + 1)
    });


    const fetchImages = useCallback(async (pageNumber: number) => {
        if (pageNumber > totalPages && totalPages > 1) return;

        setLoading(true);
        setError(null);

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/getMyMedia?page=${pageNumber}`,
            );

            if (!response.ok) {
                throw new Error(`Failed to fetch images: ${response.status}`);
            }

            const data: ApiResponse = await response.json();

            if (!data.success) {
                throw new Error(data.message || 'Failed to fetch images');
            }

            setTotalPages(data.pagination.totalPages);
            setImages((prevImages) => {
                const existingIds = new Set(prevImages.map(img => img._id));
                const newImages = data.data.filter(img => !existingIds.has(img._id));
                return [...prevImages, ...newImages];
            });
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
            setError(errorMessage);
            console.error('Error fetching images:', err);
        } finally {
            setLoading(false);
        }
    }, [totalPages]);

    // Initial fetch
    useEffect(() => {
        fetchImages(1);
    }, []);

    // Fetch new page
    useEffect(() => {
        if (page > 1) {
            fetchImages(page);
        }
    }, [page, fetchImages]);

    const [searchQuery, setSearchQuery] = useState("");
    const [aspectRatioFilter, setAspectRatioFilter] = useState("all");
    const [modelVersionFilter, setModelVersionFilter] = useState("all");
    const [sortBy, setSortBy] = useState("newest");

    const filteredAndSortedImages = useMemo(() => {
        let result = [...images];

        // 1. Apply Search Query (by videoTitle or textOnThumbnail)
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(img =>
                (img.videoTitle && img.videoTitle.toLowerCase().includes(query)) ||
                (img.textOnThumbnail && img.textOnThumbnail.toLowerCase().includes(query))
            );
        }

        // 2. Apply Aspect Ratio Filter
        if (aspectRatioFilter !== "all") {
            result = result.filter(img => img.aspectRatio === aspectRatioFilter);
        }

        // 3. Apply Model Version Filter
        if (modelVersionFilter !== "all") {
            result = result.filter(img => img.modelVersion === modelVersionFilter);
        }

        // 5. Apply Sorting
        result.sort((a, b) => {
            if (sortBy === "newest") {
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            }
            if (sortBy === "oldest") {
                return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            }
            if (sortBy === "title") {
                return (a.videoTitle || "").localeCompare(b.videoTitle || "");
            }
            return 0;
        });

        return result;
    }, [images, searchQuery, aspectRatioFilter, modelVersionFilter, sortBy]);

    if (error && images.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="text-red-500 mb-4" size={48} />
                <p className="text-red-500 text-center">{error}</p>
                <button
                    onClick={() => {
                        setError(null);
                        setPage(1);
                        fetchImages(1);
                    }}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className='flex mx-4 my-4 w-full'>

            <div className="container mx-auto px-4">
                {/* ─── PAGE HEADER ─── */}
                <div className="text-center mt-6 mb-10 flex flex-col items-center">
                    {/* Decorative top badge */}


                    <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight mb-3 md:mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-400 px-2 leading-tight">
                        My Thumbnails
                    </h1>


                </div>

                {/* ─── SEARCH & FILTERS BAR ─── */}
                <div className="w-full mb-8 flex flex-col gap-4">
                    {/* First Row: Search + Sort */}
                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                        {/* Search Input */}
                        <div className="relative flex-1 w-full">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                            <input
                                type="text"
                                placeholder="Search by video title..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.07] text-base text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#FF2D87]/40 focus:ring-1 focus:ring-[#FF2D87]/20 transition-all"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white text-xs px-1.5 py-0.5 rounded bg-white/[0.06] hover:bg-white/[0.1] transition-all"
                                >
                                    Clear
                                </button>
                            )}
                        </div>

                        {/* Sort Dropdown */}
                        <div className="relative w-full sm:w-48 shrink-0">
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="w-full appearance-none pl-4 pr-10 py-2.5 rounded-xl bg-white/[0.04] backdrop-blur-md border border-white/[0.07] text-sm text-white focus:outline-none focus:border-[#FF2D87]/40 cursor-pointer hover:bg-white/[0.06] transition-all"
                            >
                                <option value="newest" className="bg-[#121214] text-white">Newest First</option>
                                <option value="oldest" className="bg-[#121214] text-white">Oldest First</option>
                                <option value="title" className="bg-[#121214] text-white">Alphabetical (A-Z)</option>
                            </select>
                            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                                <ChevronDown className="w-4 h-4" />
                            </div>
                        </div>
                    </div>

                    {/* Second Row: Filters */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-zinc-500 font-medium mr-1.5">Filters:</span>

                        {/* Aspect Ratio Filter */}
                        <div className="relative">
                            <select
                                value={aspectRatioFilter}
                                onChange={(e) => setAspectRatioFilter(e.target.value)}
                                className="appearance-none pl-3 pr-8 py-1.5 rounded-lg bg-white/[0.04] backdrop-blur-md border border-white/[0.07] text-white/80 focus:outline-none focus:border-[#FF2D87]/40 cursor-pointer hover:bg-white/[0.06] transition-all"
                            >
                                <option value="all" className="bg-[#121214] text-white">All Ratios</option>
                                <option value="16:9" className="bg-[#121214] text-white">16:9 Landscape</option>
                                <option value="9:16" className="bg-[#121214] text-white">9:16 Portrait</option>
                                <option value="1:1" className="bg-[#121214] text-white">1:1 Square</option>
                            </select>
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
                        </div>

                        {/* Model Version Filter */}
                        <div className="relative">
                            <select
                                value={modelVersionFilter}
                                onChange={(e) => setModelVersionFilter(e.target.value)}
                                className="appearance-none pl-3 pr-8 py-1.5 rounded-lg bg-white/[0.04] backdrop-blur-md border border-white/[0.07] text-white/80 focus:outline-none focus:border-[#FF2D87]/40 cursor-pointer hover:bg-white/[0.06] transition-all"
                            >
                                <option value="all" className="bg-[#121214] text-white">All Models</option>
                                <option value="V4" className="bg-[#121214] text-white">V4</option>
                                <option value="V4_mini" className="bg-[#121214] text-white">V4 Fast</option>
                                <option value="V3" className="bg-[#121214] text-white">V3</option>
                                <option value="V2" className="bg-[#121214] text-white">V2</option>
                                <option value="V2_Fast" className="bg-[#121214] text-white">V2 Fast</option>
                                <option value="V1" className="bg-[#121214] text-white">V1</option>
                            </select>
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
                        </div>

                        {/* Active Reset Button */}
                        {(searchQuery || aspectRatioFilter !== "all" || modelVersionFilter !== "all" || sortBy !== "newest") && (
                            <button
                                onClick={() => {
                                    setSearchQuery("");
                                    setAspectRatioFilter("all");
                                    setModelVersionFilter("all");
                                    setSortBy("newest");
                                }}
                                className="ml-auto text-[#FF2D87] hover:text-[#FF4D9E] font-semibold flex items-center gap-1 hover:underline transition-all py-1"
                            >
                                Reset All
                            </button>
                        )}
                    </div>
                </div>

                {/* Empty State for Filters */}
                {filteredAndSortedImages.length === 0 && images.length > 0 && (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-500 mb-4">
                            <Search className="w-5 h-5 text-zinc-400" />
                        </div>
                        <h3 className="text-white text-base font-semibold mb-1">No matching thumbnails</h3>
                        <p className="text-zinc-500 text-sm max-w-xs mb-5">We couldn't find any thumbnails matching your search criteria. Try adjusting your filters.</p>
                        <button
                            onClick={() => {
                                  setSearchQuery("");
                                  setAspectRatioFilter("all");
                                  setModelVersionFilter("all");
                                  setSortBy("newest");
                            }}
                            className="px-4 py-2 rounded-xl bg-white/[0.05] border border-white/[0.08] text-xs font-semibold text-white hover:bg-white/[0.08] transition-all"
                        >
                            Reset Search & Filters
                        </button>
                    </div>
                )}

                <MasonryGrid>
                    {filteredAndSortedImages.map((image) => (
                        <ImageCard
                            key={image._id}
                            image={image}
                            onImageClick={setSelectedImage}
                            onDownload={handleDownload}
                        />
                    ))}
                </MasonryGrid>

                {loading ?
                    <div className="flex justify-center items-center py-8">
                        <Loader2 className="animate-spin mr-2" size={24} />
                        <span>Loading thumbnails...</span>
                    </div> : images.length == 0 ? <div className="flex justify-center items-center py-8">
                        <span className='text-gray-500/30 font-bold text-4xl'>Your generated thumbnails will show here...</span>
                    </div> : ""

                }
                {error && images.length > 0 && (
                    <div className="text-center py-4 text-red-500">
                        {error}
                    </div>
                )}

                {/* Sentinel for infinite scroll - hidden when no filtered results are visible to prevent infinite loop triggers */}
                <div ref={loaderRef} className={filteredAndSortedImages.length > 0 ? "h-px" : "hidden"} />

                {selectedImage && (
                    <ImageModal
                        image={selectedImage}
                        isOpen={!!selectedImage}
                        onClose={() => setSelectedImage(null)}
                    />
                )}
            </div>
        </div>
    );
};

export default MyMedia;