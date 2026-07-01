import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Download, Calendar, User, Tag, Layers, Crop, Wand2, FileText, ChevronDown } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { ImageData } from '@/types';
import SuperUserControls from './SuperUserControls';
import { useDownload } from '@/hooks/useExploreImages';
import LikeButton from './LikeButton';

interface ImageModalProps {
    image: ImageData;
    isOpen: boolean;
    onClose: () => void;
    onLikeChange?: (imageId: string, liked: boolean, likeCount: number) => void;
}

const metaFieldIcons: Record<string, React.ReactNode> = {
    'Text on Thumbnail': <Tag size={13} />,
    'Include Person': <User size={13} />,
    'Style': <Wand2 size={13} />,
    'Model Version': <Layers size={13} />,
    'Aspect Ratio': <Crop size={13} />,
    'Custom Instructions': <FileText size={13} />,
    'Date Created': <Calendar size={13} />,
};

const ImageModal: React.FC<ImageModalProps> = ({ image, isOpen, onClose, onLikeChange }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const { data: session } = useSession();
    const isSuperUser = session?.user.isSuperUser;
    const { handleDownload } = useDownload();
    const [showAllDetails, setShowAllDetails] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [styleName, setStyleName] = useState<string | null>(null);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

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
            const closeButton = modalRef.current?.querySelector('button');
            closeButton?.focus();
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.removeEventListener('keydown', handleTab);
            document.body.style.overflow = '';
        };
    }, [isOpen, onClose]);

    const formatTimestamp = (timestamp: string) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    if (!isOpen || !mounted) return null;

    const technicalDetails = [
        ['Text on Thumbnail', image?.textOnThumbnail],
        ['Include Person', image?.includePerson],
        ['Style', styleName || image?.style],
        ['Model Version', image?.modelVersion === 'V2_Fast' ? 'V2 Fast' : image?.modelVersion],
        ['Aspect Ratio', image?.aspectRatio],
        ['Custom Instructions', image?.customInstruction],
        ['Date Created', formatTimestamp(image.createdAt)],
    ].filter(([_, v]) => v !== undefined && v !== null && v !== '');

    return createPortal(
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6"
            style={{
                background: 'rgba(0,0,0,0.85)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
            }}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
        >
            {/*
             * Modal Card
             * Desktop: Split Row Layout, 80% screen height, fixed sidebar
             * Mobile: Scrollable column layout that adjusts automatically to content height
             */}
            <div
                ref={modalRef}
                className="relative flex flex-col sm:flex-row w-full max-w-[1100px] h-auto max-h-[90vh] sm:h-[80vh] rounded-2xl border border-white/[0.08] overflow-y-auto sm:overflow-hidden"
                style={{
                    background: 'rgba(10,10,15,0.98)',
                    boxShadow: '0 40px 120px rgba(0,0,0,0.9), 0 0 60px rgba(255,45,135,0.08)',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* ── Close Button ── */}
                <button
                    onClick={onClose}
                    aria-label="Close modal"
                    className="absolute top-4 right-4 z-20 w-9 h-9 flex items-center justify-center rounded-full border border-white/[0.12] text-white/80 cursor-pointer transition-all duration-200 hover:bg-red-500/20 hover:text-red-400 bg-black/60 backdrop-blur-md"
                >
                    <X size={16} />
                </button>

                {/* ── Left Side: Image Pane ── */}
                <div className="w-full sm:flex-1 bg-black/40 flex items-center justify-center p-4 sm:p-6 sm:h-full sm:min-h-0 relative rounded-t-2xl sm:rounded-t-0 sm:rounded-l-2xl">
                    <img
                        src={image.compressedUrl}
                        alt={image.videoTitle}
                        className="w-full h-auto sm:h-full sm:w-auto object-contain rounded-xl"
                        style={{
                            boxShadow: '0 24px 80px rgba(0,0,0,0.7)',
                            display: 'block',
                        }}
                    />
                </div>

                {/* ── Right Side: Sidebar/Details Pane ── */}
                <div className="w-full sm:w-[320px] flex-shrink-0 border-t sm:border-t-0 sm:border-l border-white/[0.06] flex flex-col bg-[#0d0d12]/95 sm:h-full sm:overflow-y-auto rounded-b-2xl sm:rounded-b-0 sm:rounded-r-2xl">

                    {/* Header info (Title & Creator) */}
                    <div className="p-5 sm:p-6 sm:pt-16 space-y-4">
                        <div>
                            <h3 id="modal-title" className="text-base sm:text-lg font-bold text-white leading-snug mb-2">
                                {image.videoTitle}
                            </h3>
                            <div className="flex items-center gap-1.5 text-zinc-400 text-xs sm:text-sm">
                                <User size={13} className="text-[#FF2D87]" />
                                <span>By <span className="text-white font-medium">{image.author?.name ?? 'You'}</span></span>
                            </div>
                        </div>

                        <hr className="border-white/[0.06]" />

                        {/* Mobile technical details toggle */}
                        <div className="block sm:hidden">
                            <button
                                onClick={() => setShowAllDetails(!showAllDetails)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF2D87] hover:text-[#FF8FBE] transition-colors uppercase tracking-wider bg-transparent p-0 border-none cursor-pointer"
                            >
                                <span>{showAllDetails ? 'Hide details' : 'More details'}</span>
                                <ChevronDown
                                    size={12}
                                    className={`transform transition-transform duration-200 ${showAllDetails ? 'rotate-180' : ''}`}
                                />
                            </button>
                        </div>

                        {/* Details rows: Always shown on desktop, toggleable on mobile */}
                        <div className={`${showAllDetails ? 'flex' : 'hidden'} sm:flex flex-col gap-4`}>
                            {technicalDetails.map(([label, value], i) => (
                                <div key={i} className="space-y-1">
                                    <div
                                        className="flex items-center gap-1.5 text-zinc-500"
                                        style={{
                                            fontSize: '0.68rem',
                                            fontWeight: 600,
                                            letterSpacing: '0.05em',
                                            textTransform: 'uppercase',
                                        }}
                                    >
                                        {metaFieldIcons[label as string]}
                                        {label}
                                    </div>
                                    <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed word-break break-word">
                                        {label === 'Style' ? (
                                            /^[0-9a-fA-F]{24}$/.test(String(value)) ? (
                                                <span className="font-mono text-[10px] bg-white/[0.04] border border-white/[0.08] px-2 py-0.5 rounded-md text-zinc-400 select-all">
                                                    {String(value)}
                                                </span>
                                            ) : (
                                                <span className="text-zinc-200 font-medium">
                                                    {String(value)}
                                                </span>
                                            )
                                        ) : (
                                            String(value)
                                        )}
                                    </p>
                                </div>
                            ))}

                            {isSuperUser && (
                                <div className="pt-2">
                                    <SuperUserControls image={image} />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Action pane at bottom */}
                    <div className="mt-auto p-5 sm:p-6 border-t border-white/[0.06] bg-[#0d0d12]/98 flex-shrink-0 rounded-b-2xl sm:rounded-b-0 sm:rounded-br-2xl space-y-3">
                        {/* Like button */}
                        <LikeButton
                            imageId={image._id}
                            initialLiked={image.isLikedByCurrentUser}
                            initialCount={image.likeCount}
                            onLikeChange={(liked, likeCount) =>
                                onLikeChange?.(image._id, liked, likeCount)
                            }
                            variant="modal"
                        />
                        <button
                            onClick={() => handleDownload(image.url, image.videoTitle)}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm text-white cursor-pointer transition-all duration-200"
                            style={{
                                background: 'linear-gradient(135deg, #FF2D87, #D91B6C)',
                                border: '1px solid rgba(255,45,135,0.3)',
                                boxShadow: '0 8px 24px rgba(255,45,135,0.25)',
                            }}
                            onMouseEnter={e => {
                                (e.currentTarget as HTMLButtonElement).style.opacity = '0.9';
                                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 32px rgba(255,45,135,0.45)';
                            }}
                            onMouseLeave={e => {
                                (e.currentTarget as HTMLButtonElement).style.opacity = '1';
                                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 24px rgba(255,45,135,0.25)';
                            }}
                        >
                            <Download size={15} />
                            Download
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ImageModal;