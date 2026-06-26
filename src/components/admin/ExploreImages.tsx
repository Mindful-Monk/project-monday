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
    isPrivate: boolean;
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
    const [styleName, setStyleName] = useState<string | null>(null);

    useEffect(() => {
        if (!image?.style) {
            setStyleName(null);
            return;
        }

        // If it's not a 24-character hex ID, it's already a friendly name
        if (!/^[0-9a-fA-F]{24}$/.test(image.style)) {
            setStyleName(image.style);
            return;
        }

        let isMounted = true;
        const fetchStyleName = async () => {
            try {
                const res = await fetch(`/api/styles/${image.style}`);
                if (res.status === 404) {
                    if (isMounted) setStyleName("Deleted Style");
                    return;
                }
                if (res.status === 403) {
                    if (isMounted) setStyleName("Private Style");
                    return;
                }
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
                const json = await res.json();
                if (json.success && json.data?.name) {
                    if (isMounted) {
                        setStyleName(json.data.name);
                    }
                }
            } catch (err) {
                console.warn(`Could not resolve style name for ${image.style}:`, err);
            }
        };

        fetchStyleName();

        return () => {
            isMounted = false;
        };
    }, [image?.style]);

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
            const downloadUrl = `/api/download?url=${encodeURIComponent(url)}&filename=${encodeURIComponent(image.videoTitle || 'image')}`;
            const link = document.createElement('a');
            link.href = downloadUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Download proxy failed, falling back to direct open:', error);
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    }, [image.videoTitle]);

    const formatTimestamp = (timestamp: string) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    if (!isOpen) return null;


     const { data: session } = useSession()
        const isSuperUser = session?.user.isSuperUser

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
                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Author</h3>
                            <p className="text-gray-900 dark:text-white">{image.author.name}</p>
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
                            {/^[0-9a-fA-F]{24}$/.test(image.style) && !styleName ? (
                                <p className="text-gray-900 dark:text-white">
                                    <span className="font-mono text-xs bg-gray-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-gray-500 dark:text-gray-400 select-all">
                                        {image.style}
                                    </span>
                                </p>
                            ) : (
                                <p className="text-gray-900 dark:text-white">{styleName || image.style}</p>
                            )}
                        </div>

                        <div>
                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Aspect Ratio</h3>
                            <p className="text-gray-900 dark:text-white">{image.aspectRatio}</p>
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

                        {isSuperUser && ( <>
                        <div className="flex items-center gap-2">
                        <label htmlFor="showExploreImageToggle" className="text-sm font-medium">
                          Show Explore Image:
                        </label>
                        <input
                          type="checkbox"
                          id="showExploreImageToggle"
                          checked={image.showInExplore}
                          onChange={async (e) => {
                            const newValue = e.target.checked;
                    
                            try {
                              const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/superUserActions/showInExplore`, {
                                  imageId: image._id,
                                  showInExplore: newValue,
                              });
                            } catch (err) {
                              console.error('Error updating:', err);
                            }
                          }}
                        />
                      </div>
                      <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Is Private:</h3>
                      <p className="text-gray-900 dark:text-white">{image.isPrivate? "true":"false"}</p>
                  </div>
                       </> )} 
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
const ExploreImages: React.FC = () => {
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
                `${process.env.NEXT_PUBLIC_API_URL || '/api'}/api/superUserActions/getExploreImages?page=${pageNumber}`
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
                    Explore Images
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

                            <div className="flex justify-between items-center mt-2 px-2">
                                <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                    {image.author.name}
                                </span>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDownload(image.url, `${image.videoTitle}`);
                                    }}
                                    className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                    aria-label="Download image"
                                >
                                    <ArrowDownToLine size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </MasonryGrid>

                {loading && (
                    <div className="flex justify-center items-center py-8">
                        <Loader2 className="animate-spin mr-2" size={24} />
                        <span>Loading more images...</span>
                    </div>
                )}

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

export default ExploreImages;