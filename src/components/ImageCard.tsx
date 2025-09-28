import React from 'react';
import { ArrowDownToLine } from 'lucide-react';
import OptimizedImage from './OptimizedImage';
import { ImageData } from '../types';

interface ImageCardProps {
    image: ImageData;
    onImageClick: (image: ImageData) => void;
    onDownload: (url: string, fileName: string) => void;
}

const ImageCard: React.FC<ImageCardProps> = ({ 
    image, 
    onImageClick, 
    onDownload 
}) => {
    const handleDownload = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDownload(image.url, `${image.videoTitle}-neamx.png`);
    };

    return (
        <div className="mb-4 group">
            <div className="relative">
                <OptimizedImage
                    src={image.compressedUrl}
                    alt={image.videoTitle}
                    className="cursor-pointer w-full shadow-md overflow-hidden rounded-sm"
                    onClick={() => onImageClick(image)}
                />
            </div>

            <div className="flex justify-between items-center mt-2 px-2">
                <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
                    {image.author.name}
                </span>
                <button
                    onClick={handleDownload}
                    className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    aria-label="Download image"
                >
                    <ArrowDownToLine size={16} />
                </button>
            </div>
        </div>
    );
};

export default ImageCard;