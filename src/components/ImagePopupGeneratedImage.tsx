"use client";

import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useDownload } from "@/hooks/useExploreImages";
import { X, Download, WandSparkles, Pencil } from "lucide-react";

// --- Types ---

interface ImageModalProps {
    thumbnailSrc: string;
    fullImageSrc: string;
    videoTitle: string;
    downloadLink: string;
}

interface ModalContentProps {
    isOpen: boolean;
    onClose: () => void;
    fullImageSrc: string;
    videoTitle: string;
    downloadLink: string;
}

// --- 1. Internal Modal Component ---
// This component contains all the logic and UI for the modal itself.

const ImageModal = ({
    isOpen,
    onClose,
    fullImageSrc,
    videoTitle,
    downloadLink,
}: ModalContentProps) => {
    const router = useRouter();
    const { handleDownload } = useDownload();
    const [hoveredButton, setHoveredButton] = useState<string | null>(null);

    // Effect to handle 'Escape' key press
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, [onClose]);

    // Define actions for the modal
    const actions = useMemo(
        () => [
            {
                id: "edit",
                text: "Edit",
                icon: <Pencil size={18} />,
                tooltip: "Edit in Thumbnail Editor",
                onClick: () => router.push(`/dashboard/thumbnail-edit?img=${downloadLink}`),
            },
            {
                id: "enhance",
                text: "Enhance",
                icon: <WandSparkles size={18} />,
                tooltip: "Enhance with AI",
                onClick: () => router.push(`/dashboard/thumbnail-enhance?img=${downloadLink}`),
            },
            {
                id: "download",
                text: "Download",
                icon: <Download size={18} />,
                tooltip: "Download Image",
                onClick: () => handleDownload(downloadLink, videoTitle),
            },
        ],
        [router, downloadLink, handleDownload, videoTitle]
    );

    // Handle click propagation
    const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ease-in-out
        ${isOpen ? "opacity-100 backdrop-blur-sm" : "opacity-0 pointer-events-none"}`}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
        >
            {/* Modal Content */}
            <div
                className={`relative w-auto h-auto max-w-5xl max-h-[90vh] bg-zinc-900/50 rounded-xl shadow-2xl overflow-hidden
          transition-all duration-300 ease-in-out border border-white/10 flex flex-col
          ${isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0"}`}
                onClick={stopPropagation}
            >
                <div className="relative flex items-center justify-center p-1">
                    {/* Visually hidden title for accessibility */}
                    <h2 id="modal-title" className="sr-only">
                        {videoTitle || "Image Preview"}
                    </h2>

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-3 right-3 z-20 p-2 text-gray-300 bg-black/30 rounded-full
            hover:text-white hover:bg-black/50 transition-all"
                        aria-label="Close modal"
                    >
                        <X size={24} />
                    </button>

                    {/* Full Image */}
                    <img
                        src={fullImageSrc}
                        alt={videoTitle || "Full image preview"}
                        className="max-w-full max-h-[85vh] object-contain rounded-lg"
                        loading="lazy"
                        style={{ filter: "blur(10px)" }} // Initial blur
                        onLoad={(e) => ((e.target as HTMLImageElement).style.filter = "none")}
                    />

                </div>

                {/* Action Buttons Bar */}
                {/* <div
                    className="shrink-0 justify-center
            flex gap-3 p-2 py-4 bg-black/50 backdrop-blur-md border-t border-white/10"
                >
                    {actions.map((button) => (
                        <div key={button.id} className="relative">
                            <button
                                className="group flex items-center gap-2 px-4 py-2 rounded-lg text-sm
                  bg-white/10 text-white/90 hover:bg-white/20 hover:text-white
                  transition-all duration-200"
                                onClick={button.onClick}
                                onMouseEnter={() => setHoveredButton(button.id)}
                                onMouseLeave={() => setHoveredButton(null)}
                                aria-label={button.tooltip}
                            >
                                {button.icon}
                                <span>{button.text}</span>
                            </button>
                        </div>
                    ))}
                </div> */}
            </div>
        </div>
    );
};

// --- 2. Main Exported Component ---
// This component is the "trigger" (the thumbnail) and manages the modal's open/closed state.

const ImagePopupGeneratedImage = ({
    thumbnailSrc,
    fullImageSrc,
    videoTitle,
    downloadLink,
}: ImageModalProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    // Ensure component is mounted before rendering portal
    useEffect(() => {
        setIsMounted(true);
    }, []);

    const openModal = () => setIsOpen(true);
    const closeModal = () => setIsOpen(false);

    // Handle keyboard accessibility for the trigger
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openModal();
        }
    };

    return (
        <>
            {/* Thumbnail Trigger */}
            <div
                className="cursor-pointer relative w-full h-full shadow-md overflow-hidden rounded-lg
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                onClick={openModal}
                role="button"
                tabIndex={0}
                onKeyDown={handleKeyDown}
                aria-label="Open image preview"
            >
                <img
                    src={thumbnailSrc}
                    alt={videoTitle || "Thumbnail preview"}
                    className="object-contain w-full h-full transition-all duration-300 hover:opacity-80"
                    loading="lazy"
                    style={{ filter: "blur(10px)" }} // Initial blur
                    onLoad={(e) => ((e.target as HTMLImageElement).style.filter = "none")}
                />
                {/* You could add an overlay icon here, like a 'Zoom' icon */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0
          hover:opacity-100 transition-opacity duration-300">
                    {/* Example icon: <ZoomIn className="text-white" size={48} /> */}
                </div>
            </div>

            {/* Modal Portal — only mounted when open */}
            {isMounted && isOpen &&
                createPortal(
                    <ImageModal
                        isOpen={isOpen}
                        onClose={closeModal}
                        fullImageSrc={fullImageSrc}
                        videoTitle={videoTitle}
                        downloadLink={downloadLink}
                    />,
                    document.body
                )}
        </>
    );
};

export default ImagePopupGeneratedImage;