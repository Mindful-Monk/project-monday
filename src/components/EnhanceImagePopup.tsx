"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { X, Download, Calendar, ZoomIn } from "lucide-react";
import { Button } from "./ui/button";
import handleDownload from "@/lib/handleDownload";

interface ImageModalProps {
    thumbnailSrc: string;
    fullImageSrc: string;
    createdDate: string;
    downloadLink: string;
}

const EnhanceImagePopup = ({
    thumbnailSrc,
    fullImageSrc,
    createdDate,
    downloadLink,
}: ImageModalProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        setIsMounted(true);

        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsOpen(false);
        };

        if (isOpen) {
            document.body.style.overflow = "hidden";
            window.addEventListener("keydown", handleEsc);
        } else {
            document.body.style.overflow = "unset";
        }

        return () => {
            window.removeEventListener("keydown", handleEsc);
            document.body.style.overflow = "unset";
        };
    }, [isOpen]);

    const openModal = () => {
        setIsOpen(true);
        setImageLoaded(false);
    };

    const closeModal = () => {
        setIsOpen(false);
        setTimeout(() => setImageLoaded(false), 300);
    };

    const modalContent = (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-500 ease-out ${
                isOpen 
                    ? "opacity-100 backdrop-blur-xl" 
                    : "opacity-0 backdrop-blur-none pointer-events-none"
            }`}
            style={{
                background: isOpen 
                    ? 'radial-gradient(ellipse at center, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.8) 100%)'
                    : 'transparent'
            }}
        >
            {/* Animated background overlay */}
            <div
                className={`absolute inset-0 transition-all duration-500 ease-out ${
                    isOpen ? "bg-black/60" : "bg-transparent"
                }`}
                onClick={closeModal}
            />

            {/* Modal container with glassmorphism */}
            <div
                className={`relative z-10 w-full max-w-7xl max-h-[90vh] mx-auto transform transition-all duration-500 ease-out ${
                    isOpen 
                        ? "scale-100 translate-y-0 opacity-100" 
                        : "scale-95 translate-y-8 opacity-0"
                }`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Glassmorphism container */}
                <div 
                    className="relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl backdrop-blur-xl"
                    style={{
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                    }}
                >
                    {/* Close button */}
                    <button
                        onClick={closeModal}
                        className="absolute top-4 right-4 z-20 p-2 rounded-full border border-white/10 backdrop-blur-md transition-all duration-300 ease-out hover:scale-110 hover:bg-red-500/20 hover:border-red-500/30 group"
                        style={{
                            background: 'rgba(255,255,255,0.1)'
                        }}
                    >
                        <X size={20} className="text-white/80 group-hover:text-red-400 transition-colors duration-300" />
                    </button>

                    <div className="flex flex-col lg:flex-row h-full max-h-[90vh]">
                        {/* Image section */}
                        <div className="flex-1 relative p-6 flex items-center justify-center min-h-[60vh] lg:min-h-[70vh]">
                            {/* Loading shimmer effect */}
                            <div 
                                className={`absolute inset-6 rounded-xl bg-gradient-to-r from-white/5 via-white/10 to-white/5 animate-pulse transition-opacity duration-500 ${
                                    imageLoaded ? 'opacity-0' : 'opacity-100'
                                }`}
                            />
                            
                            {isOpen && (
                                <div className="relative w-full h-full flex items-center justify-center">
                                    <img
                                        src={fullImageSrc}
                                        alt="Enhanced view"
                                        className={`max-w-full max-h-full object-contain rounded-xl shadow-lg transition-all duration-700 ease-out ${
                                            imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                                        }`}
                                        onLoad={() => setImageLoaded(true)}
                                        style={{
                                            filter: imageLoaded ? 'none' : 'blur(10px)',
                                        }}
                                    />
                                    
                                    {/* Image overlay gradient */}
                                    <div 
                                        className="absolute inset-0 rounded-xl opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                                        style={{
                                            background: 'linear-gradient(45deg, rgba(0,0,0,0.1) 0%, transparent 50%, rgba(255,255,255,0.1) 100%)'
                                        }}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Info panel */}
                        <div className="lg:w-80 p-6 lg:p-8 border-t lg:border-t-0 lg:border-l border-white/10">
                            <div 
                                className="h-full rounded-xl p-6 border border-white/5"
                                style={{
                                    background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)'
                                }}
                            >
                                <div className="space-y-8">
                                    {/* Date section */}
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2 text-white/60">
                                            <Calendar size={16} />
                                            <span className="text-xs font-medium uppercase tracking-wider">Created</span>
                                        </div>
                                        <p className="text-white/90 text-xs font-light ">{createdDate}</p>
                                    </div>

                                    {/* Download button */}
                                    <div className="">
                                        <Button
                                            onClick={() => handleDownload(downloadLink)}
                                            className="w-full group relative overflow-hidden rounded-xl border border-white/20 bg-gradient-to-r from-blue-600/80 to-purple-600/80 hover:from-blue-500 hover:to-purple-500 text-white font-medium py-3 px-6 shadow-lg hover:shadow-blue-500/25 transition-all duration-300 ease-out hover:scale-105 hover:-translate-y-0.5"
                                        >
                                            <div className="flex items-center justify-center gap-2">
                                                <Download size={18} className="group-hover:animate-bounce" />
                                                <span>Download Image</span>
                                            </div>
                                            
                                            {/* Button shine effect */}
                                            <div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out" />
                                        </Button>
                                    </div>

                                    {/* Decorative elements */}
                                    {/* <div className="flex justify-center pt-6">
                                        <div className="flex space-x-1">
                                            {[...Array(3)].map((_, i) => (
                                                <div
                                                    key={i}
                                                    className="w-2 h-2 rounded-full bg-white/20 animate-pulse"
                                                    style={{
                                                        animationDelay: `${i * 0.2}s`,
                                                        animationDuration: '2s'
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    </div> */}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <>
            {/* Thumbnail trigger */}
            <div 
                className="cursor-pointer relative w-full h-full group overflow-hidden rounded-lg"
                onClick={openModal}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* Thumbnail container with glassmorphism on hover */}
                <div 
                    className="relative w-full h-full overflow-hidden rounded-lg border border-white/5 transition-all duration-500 ease-out group-hover:border-white/20"
                    style={{
                        background: isHovered 
                            ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
                            : 'transparent'
                    }}
                >
                    <img
                        src={thumbnailSrc}
                        alt="Thumbnail"
                        className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-110 group-hover:brightness-110"
                        loading="lazy"
                        style={{
                            filter: "blur(8px)",
                        }}
                        onLoad={(e) => {
                            (e.target as HTMLImageElement).style.filter = "none";
                        }}
                    />
                    
                    {/* Hover overlay */}
                    <div 
                        className={`absolute inset-0 transition-all duration-500 ease-out ${
                            isHovered 
                                ? 'bg-gradient-to-tr from-blue-500/20 via-transparent to-purple-500/20' 
                                : 'bg-transparent'
                        }`}
                    />
                    
                    {/* Zoom icon */}
                    <div 
                        className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ease-out ${
                            isHovered 
                                ? 'opacity-100 scale-100' 
                                : 'opacity-0 scale-75'
                        }`}
                    >
                        <div 
                            className="p-3 rounded-full border border-white/20 backdrop-blur-md shadow-lg"
                            style={{
                                background: 'rgba(255,255,255,0.15)'
                            }}
                        >
                            <ZoomIn size={24} className="text-white drop-shadow-lg" />
                        </div>
                    </div>
                </div>
            </div>
            
            {isMounted && createPortal(modalContent, document.body)}
        </>
    );
};

export default EnhanceImagePopup;