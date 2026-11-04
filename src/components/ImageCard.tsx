'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { ArrowDownToLine, Eye, Pin } from 'lucide-react';
import OptimizedImage from './OptimizedImage';
import { ImageData } from '../types';
import LikeButton from './LikeButton';

interface ImageCardProps {
    image: ImageData;
    onImageClick: (image: ImageData) => void;
    onDownload: (url: string, fileName: string) => void;
    onLikeChange?: (imageId: string, liked: boolean, likeCount: number) => void;
}

const ImageCard: React.FC<ImageCardProps> = ({
    image,
    onImageClick,
    onDownload,
    onLikeChange,
}) => {
    const { data: session } = useSession();
    const handleDownload = (e: React.MouseEvent) => {
        e.stopPropagation();
        const filename = image.videoTitle?.trim() || 'thumbnail';
        onDownload(image.url, filename);
    };

    return (
        <div
            className="group mb-5"
            style={{ breakInside: 'avoid' }}
        >
            <div
                className="relative overflow-hidden"
                style={{
                    borderRadius: '16px',
                    cursor: 'pointer',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.05)',
                    transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                onClick={() => onImageClick(image)}
                onMouseEnter={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.transform = 'translateY(-3px) scale(1.008)';
                    el.style.boxShadow = '0 25px 50px -12px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.08)';
                    el.style.borderColor = 'rgba(255,255,255,0.15)';
                }}
                onMouseLeave={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.transform = 'translateY(0) scale(1)';
                    el.style.boxShadow = 'none';
                    el.style.borderColor = 'rgba(255,255,255,0.05)';
                }}
            >
                <OptimizedImage
                    src={image.compressedUrl || image.url}
                    alt={image.videoTitle}
                    className="w-full block"
                    style={{ display: 'block' }}
                />

                {/* Pin badge — visible to admin */}
                {session?.user?.isSuperUser && (image.pinnedOrder ?? 0) > 0 && (
                    <div
                        className="absolute top-2 left-2 z-10 flex items-center gap-1 px-1.5 py-0.5 rounded-md"
                        style={{
                            background: 'rgba(251, 191, 36, 0.15)',
                            border: '1px solid rgba(251, 191, 36, 0.3)',
                            backdropFilter: 'blur(8px)',
                        }}
                        title={`Pinned #${image.pinnedOrder}`}
                    >
                        <Pin size={9} className="text-amber-400" />
                        <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                            {image.pinnedOrder}
                        </span>
                    </div>
                )}

                {/* Hover overlay */}
                <div
                    className="absolute inset-0 flex flex-col justify-between p-3.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                        background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.6) 100%)',
                    }}
                >
                    {/* Top-right: view icon */}
                    <div className="flex justify-end">
                        <div
                            style={{
                                padding: '6px',
                                borderRadius: '50%',
                                background: 'rgba(0,0,0,0.5)',
                                backdropFilter: 'blur(12px)',
                                WebkitBackdropFilter: 'blur(12px)',
                                border: '1px solid rgba(255,255,255,0.15)',
                            }}
                        >
                            <Eye size={13} color="white" />
                        </div>
                    </div>

                    {/* Bottom row: author + download */}
                    <div className="flex items-center justify-between gap-2">
                        <span
                            className="truncate text-white font-medium tracking-tight"
                            style={{ fontSize: 'var(--text-sm)', textShadow: '0 1px 3px rgba(0,0,0,0.6)' }}
                        >
                            {image.author?.name || 'You'}
                        </span>

                        <button
                            onClick={handleDownload}
                            aria-label="Download image"
                            style={{
                                flexShrink: 0,
                                padding: '6px',
                                borderRadius: '50%',
                                background: 'rgba(255, 255, 255, 0.1)',
                                backdropFilter: 'blur(12px)',
                                WebkitBackdropFilter: 'blur(12px)',
                                border: '1px solid rgba(255,255,255,0.15)',
                                cursor: 'pointer',
                                transition: 'background 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s cubic-bezier(0.16, 1, 0.3, 1), transform 0.15s ease, box-shadow 0.2s ease',
                            }}
                            onMouseEnter={e => {
                                const btn = e.currentTarget as HTMLButtonElement;
                                btn.style.background = '#FF2D87';
                                btn.style.borderColor = 'rgba(255,255,255,0.2)';
                                btn.style.boxShadow = '0 0 12px rgba(255,45,135,0.4)';
                                btn.style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={e => {
                                const btn = e.currentTarget as HTMLButtonElement;
                                btn.style.background = 'rgba(255, 255, 255, 0.1)';
                                btn.style.borderColor = 'rgba(255,255,255,0.15)';
                                btn.style.boxShadow = 'none';
                                btn.style.transform = 'scale(1)';
                            }}
                        >
                            <ArrowDownToLine size={13} color="white" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Title + Like — always rendered so like button is always visible */}
            <div className="px-1 mt-2.5 flex items-center justify-between gap-2">
                {image.videoTitle ? (
                    <p
                        className="text-xs font-semibold text-white/65 tracking-tight leading-snug truncate group-hover:text-[#FF2D87] transition-colors duration-300 cursor-pointer flex-1 min-w-0"
                        title={image.videoTitle}
                        onClick={() => onImageClick(image)}
                    >
                        {image.videoTitle}
                    </p>
                ) : (
                    <span className="flex-1" />
                )}

                <LikeButton
                    imageId={image._id}
                    initialLiked={image.isLikedByCurrentUser}
                    initialCount={image.likeCount}
                    onLikeChange={(liked, likeCount) =>
                        onLikeChange?.(image._id, liked, likeCount)
                    }
                    variant="card"
                />
            </div>
        </div>
    );
};

export default ImageCard;
