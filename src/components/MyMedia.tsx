'use client'
// import { useEffect, useState } from 'react'
// import ImagePopup from './EnhanceImagePopup';
// import { ArrowDownToLine } from 'lucide-react';
// import ImagePopupGeneratedImage from './ImagePopupGeneratedImage';
// import formatTimestamp from '@/lib/formatTimestamp';
// import Image from 'next/image';
// import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
// import handleDownload from '@/lib/handleDownload';

// interface Pagination {
//     currentPage: number;
//     totalPages: number;
//     totalItems: number;
// }

// interface ImageData {
//     _id: string;
//     // Add other properties your images have
//     [key: string]: any;
// }

// interface ApiResponse {
//     message: string;
//     success: boolean;
//     data: ImageData[];
//     pagination: Pagination;
//     freshFetch?: boolean;
//     cachedAt?: string;
// }

// const MyMedia = () => {
//     const [images, setImages] = useState<ImageData[]>([]);
//     const [loading, setLoading] = useState(false);
//     const [totalPages, setTotalPages] = useState(1);
//     const [currentPage, setCurrentPage] = useState(1); // Keep track of current page for refresh

//     async function fetchImages(pageNumber: number, isRefresh: boolean = false) {
//         if (loading && !isRefresh) return; // Allow refresh even if loading
//         if (!isRefresh && pageNumber > totalPages && totalPages > 0 && pageNumber !== 1) return;

//         setLoading(true);

//         try {
//             const res = await fetch(
//                 `${process.env.NEXT_PUBLIC_API_URL}/api/getMyMedia?page=${pageNumber}`,
//                 { next: { revalidate: 3600 } } // This tells Next.js server to cache for 1 hr
//             );

//             if (!res.ok) throw new Error("Failed to fetch community images");

//             const json: ApiResponse = await res.json();

//             // If it's a refresh of the first page or the very first load
//             if (pageNumber === 1) {
//                 setImages(json.data);
//             } else if (!isRefresh) { // Append only if not a refresh of current data
//                 setImages((prev) => [...prev, ...json.data]);
//             } else { // isRefresh and not page 1 (though typically refresh is for page 1)
//                 // Decide how to handle refresh for other pages if necessary
//                 // For now, let's assume refresh primarily targets resetting to first page with new data
//                 setImages(json.data);
//             }

//             setTotalPages(json.pagination.totalPages);
//             setCurrentPage(pageNumber); // Update current page
//         } catch (error) {
//             console.error("Error fetching community images:", error);
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchImages(1); // Fetch first page on component mount

//         // Optional: Auto-refresh data every hour
//         const intervalId = setInterval(() => {
//             console.log("Refreshing images data after 1 hour...");
//             fetchImages(1, true); // Fetch page 1 again, indicating it's a refresh
//         }, 3600 * 1000); // 1 hour in milliseconds

//         return () => clearInterval(intervalId); // Cleanup interval on component unmount
//     }, []);

//     return (
//         <div>
//             {images.length > 0 ? (
//                 <>
//                     <div>
//                         <span className='text-lg mx-2'>My Media</span>

//                         <div className='mt-4 columns-2 md:columns-3 gap-3 px-1' >
//                             {
//                                 images.map((item: any, index: number) => (
//                                     <div className='mb-3 break-inside-avoid  overflow-hidden relative' key={index} >
//                                         <ImagePopupGeneratedImage
//                                             thumbnailSrc={item.compressedUrl}
//                                             fullImageSrc={item.url}
//                                             videoTitle={item.videoTitle!}
//                                             createdDate={formatTimestamp(item.createdAt)}
//                                             downloadLink={item.url}
//                                             includeText={item.isTextOnThumbnail}
//                                             textOnThumbnail={item.textOnThumbnail}
//                                             includePerson={item.includePerson}
//                                             style={item.style}
//                                             aspectRatio={item.aspectRatio}
//                                             customInstructions={item.customInstructions}
//                                         />
//                                         <div className='flex opacity-80 text-sm justify-between left-0 w-full'>
//                                             <div className='flex items-center'>
//                                         {/* <Avatar>
//                                                 <AvatarImage className='max-w-12' src={item.author.avatar} />
//                                                 <AvatarFallback>N</AvatarFallback>
//                                             </Avatar> */}
//                                             {/* <span className='p-1 px-3 rounded-xl'>{item.author.name}</span> */}
//                                             </div>
//                                                 <button className='flex gap-6 z-10' onClick={()=>handleDownload(item.url)} >
//                                                 <span className=' p-2 rounded-xl hover:bg-zinc-400/50 hover:cursor-pointer' ><ArrowDownToLine width={16} height={16} /></span>
//                                                  </button>
//                                             {/* <div className='absolute h-20 bg-gradient-to-b to-black/50 from-transparent bottom-0 left-0  rounded-2xl w-full' ></div> */}
//                                         </div>
//                                     </div>
//                                 ))
//                             }
//                         </div>
//                     </div>
//                 </>
//             ) : (
//                 <div className="text-gray-500 text-center">
//                     {loading && "Loading images..."}
//                 </div>
//             )}
//         </div>
//     );
// }
// export default MyMedia






import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { ArrowDownToLine, X, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { useSession } from 'next-auth/react';
import axios from 'axios';

// Types
interface ImageData {
    _id: string;
    compressedUrl: string;
    url: string;
    videoTitle: string;
    createdAt: string;
    textOnThumbnail?: string;
    isTextOnThumbnail: string;
    includePerson: string;
    style: string;
    aspectRatio: string;
    customInstructions: string;
    author: {
        name: string;
    };
    showInExplore: boolean;
    modelVersion: string;
}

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

// Optimized Image Component with lazy loading and error handling
const OptimizedImage: React.FC<{
    src: string;
    alt: string;
    className?: string;
    onClick?: () => void;
    style?: React.CSSProperties;
}> = ({ src, alt, className, onClick, style }) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [hasError, setHasError] = useState(false);

    return (
        <div className={`relative ${className}`} onClick={onClick} style={style}>
            {!isLoaded && !hasError && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-200 dark:bg-gray-800 rounded-sm">
                    <Loader2 className="animate-spin text-gray-400" size={24} />
                </div>
            )}
            {hasError ? (
                <div className="flex items-center justify-center h-48 bg-gray-200 dark:bg-gray-800 rounded-sm">
                    <AlertCircle className="text-gray-400" size={32} />
                </div>
            ) : (
                <img
                    src={src}
                    alt={alt}
                    className={`w-full h-full object-cover rounded-sm transition-opacity duration-300 ${isLoaded ? 'opacity-100 hover:opacity-80' : 'opacity-0'
                        }`}
                    loading="lazy"
                    onLoad={() => setIsLoaded(true)}
                    onError={() => setHasError(true)}
                />
            )}
        </div>
    );
};

// Modal Component
const ImageModal: React.FC<{
    image: ImageData;
    isOpen: boolean;
    onClose: () => void;
}> = ({ image, isOpen, onClose }) => {
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        const handleTab = (e: KeyboardEvent) => {
            if (e.key === 'Tab' && modalRef.current) {
                const focusableElements = modalRef.current.querySelectorAll(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );
                const firstElement = focusableElements[0] as HTMLElement;
                const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

                if (e.shiftKey && document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement?.focus();
                } else if (!e.shiftKey && document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement?.focus();
                }
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.addEventListener('keydown', handleTab);
            document.body.style.overflow = 'hidden';

            // Focus management
            const closeButton = modalRef.current?.querySelector('button');
            closeButton?.focus();
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.removeEventListener('keydown', handleTab);
            document.body.style.overflow = '';
        };
    }, [isOpen, onClose]);

    const handleDownload = useCallback(async (url: string, videoTitle: string) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `${image.videoTitle}-neamx.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error('Download failed:', error);
        }
    }, [image._id]);

    const formatTimestamp = (timestamp: string) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    if (!isOpen) return null;
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
        >
            <div
                ref={modalRef}
                className="relative bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full h-full max-h-[95vh] max-w-[95vw] mx-4 p-0 flex flex-col md:flex-row overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                    aria-label="Close modal"
                >
                    <X size={20} />
                </button>

                <div className="flex-1 flex items-center justify-center p-4 min-h-0">
                    <div className="relative w-full h-full flex items-center justify-center">
                        <img
                            src={image.compressedUrl}
                            alt={image.videoTitle}
                            className="max-w-full max-h-full object-contain rounded-lg"
                            style={{
                                maxHeight: '80vh',
                                maxWidth: '100%',
                                height: 'auto',
                                width: 'auto'
                            }}
                        />
                    </div>
                </div>

                <div className="w-full md:w-80 p-6 overflow-y-auto space-y-4 bg-gray-50 dark:bg-zinc-800 md:max-h-full">
                    <h2 id="modal-title" className="text-xl font-semibold text-gray-900 dark:text-white">
                        Image Details
                    </h2>

                    <div className="space-y-3">
                        <div>
                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Video Title</h3>
                            <p className="text-gray-900 dark:text-white">{image.videoTitle}</p>
                        </div>

                        <div>
                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Text on Thumbnail</h3>
                            <p className="text-gray-900 dark:text-white">{image.isTextOnThumbnail}</p>
                            {image.textOnThumbnail && (
                                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">"{image.textOnThumbnail}"</p>
                            )}
                        </div>

                        <div>
                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Include Person</h3>
                            <p className="text-gray-900 dark:text-white">{image.includePerson}</p>
                        </div>

                        <div>
                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Style</h3>
                            <p className="text-gray-900 dark:text-white">{image.style}</p>
                        </div>

                        <div>
                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Aspect Ratio</h3>
                            <p className="text-gray-900 dark:text-white">{image.aspectRatio}</p>
                        </div>

                        <div>
                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Model Version</h3>
                            <p className="text-gray-900 dark:text-white">{image.modelVersion}</p>
                        </div>

                        {image.customInstructions && (
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Custom Instructions</h3>
                                <p className="text-gray-900 dark:text-white">{image.customInstructions}</p>
                            </div>
                        )}

                        <div>
                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Date Created</h3>
                            <p className="text-gray-900 dark:text-white">{formatTimestamp(image.createdAt)}</p>
                        </div>
                    </div>

                    <button
                        onClick={() => handleDownload(image.url, image.videoTitle)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        Download Image
                    </button>
                </div>
            </div>
        </div>
    );
};

// Simple Row-First Masonry Grid Component
const MasonryGrid: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [columns, setColumns] = useState(3);

    useEffect(() => {
        const updateColumns = () => {
            const width = window.innerWidth;
            let newColumns;
            if (width < 768) newColumns = 1;
            else if (width < 1024) newColumns = 2;
            else newColumns = 3;

            setColumns(newColumns);
        };

        updateColumns();
        window.addEventListener('resize', updateColumns);
        return () => window.removeEventListener('resize', updateColumns);
    }, []);

    // Simple row-first distribution: fill left-to-right, then next row
    const childArray = React.Children.toArray(children);
    const columnArrays = Array.from({ length: columns }, () => [] as React.ReactNode[]);

    // Distribute items row by row (left to right, then next row)
    childArray.forEach((child, index) => {
        const columnIndex = index % columns;
        columnArrays[columnIndex].push(child);
    });

    return (
        <div className="flex gap-4 items-start">
            {columnArrays.map((column, columnIndex) => (
                <div key={columnIndex} className="flex-1 flex flex-col gap-4">
                    {column}
                </div>
            ))}
        </div>
    );
};

// Main Component
const MyMedia: React.FC = () => {
    const [images, setImages] = useState<ImageData[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedImage, setSelectedImage] = useState<ImageData | null>(null);
    const loaderRef = useRef<HTMLDivElement>(null);
    const observerRef = useRef<IntersectionObserver | null>(null);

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

    // Intersection Observer setup
    useEffect(() => {
        if (observerRef.current) observerRef.current.disconnect();

        observerRef.current = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;
                if (entry.isIntersecting && !loading && page < totalPages) {
                    setPage(prev => prev + 1);
                }
            },
            { threshold: 0.1, rootMargin: '3000px' }
        );

        const currentLoader = loaderRef.current;
        if (currentLoader && observerRef.current) {
            observerRef.current.observe(currentLoader);
        }

        return () => {
            if (observerRef.current) observerRef.current.disconnect();
        };
    }, [loading, page, totalPages]);

    // Fetch new page
    useEffect(() => {
        if (page > 1) {
            fetchImages(page);
        }
    }, [page, fetchImages]);

    const handleDownload = useCallback(async (url: string, fileName?: string) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = fileName || 'image.jpg';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error('Download failed:', error);
        }
    }, []);

    const memoizedImages = useMemo(() => images, [images]);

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
        <div className='flex mx-4 my-4'>

            <div className="container mx-auto px-4 py-6">
                <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
                    My Thumbnails
                </h1>

                <MasonryGrid>
                    {memoizedImages.map((image) => (
                        <div key={image._id} className="mb-4 group">
                            <div className="relative">
                                <OptimizedImage
                                    src={image.compressedUrl}
                                    alt={image.videoTitle}
                                    className="cursor-pointer w-full shadow-md overflow-hidden rounded-sm"
                                    onClick={() => setSelectedImage(image)}
                                />
                            </div>
                        </div>
                    ))}
                </MasonryGrid>

                {loading ?
                    <div className="flex justify-center items-center py-8">
                        <Loader2 className="animate-spin mr-2" size={24} />
                        <span>Loading more images...</span>
                    </div> : images.length==0 ? <div className="flex justify-center items-center py-8">
                        <span className='text-gray-500/30 font-bold text-4xl'>Your generated thumbnails will show here...</span>
                    </div> : ""
                
            }
                {error && images.length > 0 && (
                    <div className="text-center py-4 text-red-500">
                        {error}
                    </div>
                )}

                <div ref={loaderRef} className="h-px" />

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