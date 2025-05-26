"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { X } from "lucide-react";

interface ImageModalProps {
    thumbnailSrc: string;
    fullImageSrc: string;
    videoTitle: string;
    createdDate: string;
    downloadLink: string;
    includeText: string
            textOnThumbnail: string
            includePerson: string
            style:string
            aspectRatio: string
            customInstructions: string
}


const ImagePopupGeneratedImage = ({
    thumbnailSrc,
    fullImageSrc,
    videoTitle,
    createdDate,
    downloadLink,
    includeText,
    textOnThumbnail,
    includePerson,
    style,
    aspectRatio,
    customInstructions,
}: ImageModalProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);

        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsOpen(false);
        };

        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, []);

    const modalContent = (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
        >
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={() => setIsOpen(false)}
            />

            <div
                className="relative z-10 bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full h-full max-h-10/12 max-w-10/12 mx-4 md:mx-10 p-4 md:flex"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="w-full md:w-full relative h-full md:h-full">
                    {isOpen && (
                       <img
                       src={fullImageSrc}
                       alt="Full image"
                       className="rounded-lg"
                       loading="lazy"
                       style={{
                           filter: "blur(10px)",
                           objectFit: "contain", // CSS property for styling
                           width: "100%",
                           height: "100%",
                       }}
                       onLoad={(e) => ((e.target as HTMLImageElement).style.filter = "none")}
                   />
                   
                    )}
                </div>

                <div className="w-full text-gray-300 md:w-1/2 mt-4 md:mt-0 md:pl-6 space-y-6">
                    <button
                        onClick={() => setIsOpen(false)}
                        className="absolute top-2 right-2 text-gray-500 hover:text-red-500"
                    >
                        <X size={24} />
                    </button>
                    <div className="space-y-2">
                        <p className="text-sm text-gray-500">Video Title:</p>
                        <p className="text-base font-medium">{videoTitle}</p>
                    </div>
                    <div className="space-y-2">
                        <p className="text-sm text-gray-500">Have Text on Thumbnail:</p>
                        <p className="text-base font-medium">{includeText}</p>
                        <p className="text-sm text-gray-500">Text on Thumbnail:</p>
                        <p className="text-base font-medium">{textOnThumbnail}</p>
                    </div>
                    <div className="space-y-2">
                        <p className="text-sm text-gray-500">Include Person:</p>
                        <p className="text-base font-medium">{includePerson}</p>
                    </div>
                    <div className="space-y-2">
                        <p className="text-sm text-gray-500">Style:</p>
                        <p className="text-base font-medium">{style}</p>
                    </div>
                    <div className="space-y-2">
                        <p className="text-sm text-gray-500">Aspect Ratio:</p>
                        <p className="text-base font-medium">{aspectRatio}</p>
                    </div>
                    <div className="space-y-2">
                        <p className="text-sm text-gray-500">Custom Instruction:</p>
                        <p className="text-base font-medium">{customInstructions}</p>
                    </div>
                    <div className="space-y-2">
                        <p className="text-sm text-gray-500">Date Created:</p>
                        <p className="text-base">{createdDate}</p>
                    </div>
                    <div className="space-x-36" >
                        <a
                            href={downloadLink}
                            download
                            className="inline-block mt-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
                        >
                            Download
                        </a>

                        {/* <a
                            href={downloadLink}
                            download
                            className="inline-block mt-2 bg-zinc-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
                        >
                            Remix
                        </a> */}
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <>
           <div className="cursor-pointer relative w-full h-full rounded-lg shadow-md overflow-hidden" onClick={() => setIsOpen(true)}>
  
    <img
    src={thumbnailSrc}
    alt="Full image"
    className="rounded-lg object-cover hover:opacity-80 transition"
    loading="lazy"
    style={{
        filter: "blur(10px)",
        objectFit: "contain", // CSS property for styling
        width: "100%",
        height: "100%",
    }}
    onLoad={(e) => ((e.target as HTMLImageElement).style.filter = "none")}
/>

</div>
{isMounted && createPortal(modalContent, document.body)}
        </>
    );
}
export default ImagePopupGeneratedImage