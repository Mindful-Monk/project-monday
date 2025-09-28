import React, { useEffect, useRef, useCallback } from 'react';
import { X } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { ImageData } from '@/types';
import SuperUserControls from './SuperUserControls';

interface ImageModalProps {
    image: ImageData;
    isOpen: boolean;
    onClose: () => void;
}

const ImageModal: React.FC<ImageModalProps> = ({ image, isOpen, onClose }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const { data: session } = useSession();
    const isSuperUser = session?.user.isSuperUser;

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

    const handleDownload = useCallback(async (url: string, videoTitle: string) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `${videoTitle}-neamx.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error('Download failed:', error);
        }
    }, []);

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
                            <p className="text-gray-900 dark:text-white">{image.style}</p>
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

                        {isSuperUser && <SuperUserControls image={image} />}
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

export default ImageModal;