import React, { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';

interface OptimizedImageProps {
    src: string;
    alt: string;
    className?: string;
    onClick?: () => void;
    style?: React.CSSProperties;
}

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


export default OptimizedImage;