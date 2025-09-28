import React, { useEffect, useState, useMemo } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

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

    if (error && images.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="text-red-500 mb-4" size={48} />
                <p className="text-red-500 text-center">{error}</p>
                <button
                    onClick={handleRetry}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div >
            <CategoryFilter 
                onCategoryClick={handleCategoryClick}
                activeCategory={category as string}
            />

            <div className="container mx-auto py-6">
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