import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';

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
                    className="absolute inset-0 rounded-xl bg-white/[0.04] border border-white/[0.06]"
                    style={{
                        backgroundImage:
                            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)',
                        backgroundSize: '200% 100%',
                        animation: 'shimmer 1.6s infinite linear',
                    }}
                />
            )}

            {hasError ? (
                <div className="flex items-center justify-center h-40 bg-white/[0.02] rounded-xl">
                    <AlertCircle className="text-white/20" size={28} />
                </div>
            ) : (
                <img
                    src={src}
                    alt={alt}
                    className={`w-full block object-cover rounded-xl transition-opacity duration-500 ${
                        isLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                    loading="lazy"
                    onLoad={() => setIsLoaded(true)}
                    onError={() => setHasError(true)}
                />
            )}

            <style>{`
                @keyframes shimmer {
                    0%   { background-position: -200% 0; }
                    100% { background-position:  200% 0; }
                }
            `}</style>
        </div>
    );
};

export default OptimizedImage;