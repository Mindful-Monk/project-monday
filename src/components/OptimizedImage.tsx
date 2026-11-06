import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import styles from './OptimizedImage.module.css';

interface OptimizedImageProps {
    src: string;
    alt: string;
    className?: string;
    onClick?: () => void;
    style?: React.CSSProperties;
}

const SourceImage: React.FC<OptimizedImageProps> = ({ src, alt, className, onClick, style }) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [hasError, setHasError] = useState(false);

    return (
        <div
            className={`relative overflow-hidden ${className ?? ''}`}
            onClick={onClick}
            style={{
                /* Hold 16:9 space while loading so the card never collapses */
                aspectRatio: isLoaded ? 'auto' : '16 / 9',
                background: 'rgba(255,255,255,0.03)',
                borderRadius: '12px',
                ...style,
            }}
        >
            {/* Shimmer skeleton — visible while loading */}
            {!isLoaded && !hasError && (
                <div
                    className={`${styles.shimmer} absolute inset-0 rounded-xl bg-white/[0.04] border border-white/[0.06]`}
                    aria-hidden="true"
                />
            )}

            {hasError ? (
                <div className="flex items-center justify-center h-40 bg-white/[0.02] rounded-xl" role="img" aria-label={`${alt || 'Image'} — preview unavailable`}>
                    <AlertCircle className="text-white/20" size={28} aria-hidden="true" />
                </div>
            ) : (
                <img
                    src={src}
                    alt={alt}
                    className={`w-full block object-cover rounded-xl transition-opacity duration-500 ${
                        isLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                    loading="lazy"
                    decoding="async"
                    onLoad={() => setIsLoaded(true)}
                    onError={() => setHasError(true)}
                />
            )}
        </div>
    );
};

// Reset load/error state when a card receives a different source.
const OptimizedImage: React.FC<OptimizedImageProps> = props => <SourceImage key={props.src} {...props} />;

export default OptimizedImage;
