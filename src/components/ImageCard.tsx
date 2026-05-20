import React from 'react';
import { ArrowDownToLine, Eye } from 'lucide-react';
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
        onDownload(image.url, `${image.videoTitle}`);
    };

    return (
        <div
            className="group mb-4"
            style={{ breakInside: 'avoid' }}
        >
            <div
                className="relative overflow-hidden"
                style={{
                    borderRadius: '12px',
                    cursor: 'pointer',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s ease, border-color 0.3s ease',
                }}
                onClick={() => onImageClick(image)}
                onMouseEnter={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.transform = 'translateY(-4px) scale(1.01)';
                    el.style.boxShadow = '0 20px 60px rgba(0,0,0,0.6), 0 0 30px rgba(139,92,246,0.15)';
                    el.style.borderColor = 'rgba(139,92,246,0.35)';
                }}
                onMouseLeave={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.transform = 'translateY(0) scale(1)';
                    el.style.boxShadow = 'none';
                    el.style.borderColor = 'rgba(255,255,255,0.07)';
                }}
            >
                <OptimizedImage
                    src={image.compressedUrl}
                    alt={image.videoTitle}
                    className="w-full block"
                    style={{ display: 'block' }}
                />

                {/* Hover overlay */}
                <div
                    className="absolute inset-0 flex flex-col justify-between p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    style={{
                        background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, transparent 40%, transparent 60%, rgba(0,0,0,0.75) 100%)',
                    }}
                >
                    {/* Top-right: view icon */}
                    <div className="flex justify-end">
                        <div
                            style={{
                                padding: '6px',
                                borderRadius: '50%',
                                background: 'rgba(0,0,0,0.5)',
                                backdropFilter: 'blur(8px)',
                                border: '1px solid rgba(255,255,255,0.15)',
                            }}
                        >
                            <Eye size={14} color="white" />
                        </div>
                    </div>

                    {/* Bottom row: author + download */}
                    <div className="flex items-center justify-between gap-2">
                        <span
                            className="truncate text-white font-medium"
                            style={{ fontSize: '0.75rem', textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}
                        >
                            {image.author.name}
                        </span>

                        <button
                            onClick={handleDownload}
                            aria-label="Download image"
                            style={{
                                flexShrink: 0,
                                padding: '6px',
                                borderRadius: '50%',
                                background: 'rgba(139,92,246,0.85)',
                                backdropFilter: 'blur(8px)',
                                border: '1px solid rgba(167,139,250,0.4)',
                                cursor: 'pointer',
                                transition: 'background 0.2s ease, transform 0.15s ease',
                            }}
                            onMouseEnter={e => {
                                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(109,40,217,0.95)';
                                (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={e => {
                                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(139,92,246,0.85)';
                                (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
                            }}
                        >
                            <ArrowDownToLine size={13} color="white" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImageCard;