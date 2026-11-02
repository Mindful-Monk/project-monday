"use client";

import React, { useMemo } from "react";

interface Props {
  loading: boolean;
  aspectRatio?: string;
  progress: number;
  modelVersion?: string;
  embedded?: boolean;
}

export default function GeneratingImageAnimation({
  loading,
  aspectRatio = "16:9",
  progress = 0,
  embedded = false,
}: Props) {

  // Aspect ratio class matching final thumbnail dimensions
  const aspectClass = useMemo(() => {
    if (aspectRatio === "9:16") return "aspect-[9/16] max-w-[340px]";
    if (aspectRatio === "1:1") return "aspect-square max-w-[480px]";
    return "aspect-[16/9] w-full";
  }, [aspectRatio]);
  if (!loading) return null;

  // Circular progress calculations (radius 18 in a 48x48 viewBox)
  const radius = 18;
  const circumference = 2 * Math.PI * radius; // ~113.1
  const clampedProgress = Math.max(5, Math.min(100, Math.round(progress)));
  const strokeDashoffset =
    circumference - (clampedProgress / 100) * circumference;

  return (
    <div
      className={embedded ? 'absolute inset-0 flex h-full w-full items-center justify-center overflow-hidden' : `relative w-full mx-auto rounded-2xl overflow-hidden bg-[#0d0d12]/80 border border-white/[0.08] backdrop-blur-xl shadow-2xl shadow-black/50 flex items-center justify-center transition-all duration-300 ${aspectClass}`}
      style={embedded ? undefined : {
        minHeight:
          aspectRatio === "9:16" ? "420px" : aspectRatio === "1:1" ? "320px" : "220px",
      }}
    >
      {/* ── Shimmer Wave Skeleton (Left to Right, Calmer/Slower Speed) ── */}
      <div className="absolute inset-0 pointer-events-none rounded-2xl overflow-hidden">
        <div
          className="neamx-generation-shimmer absolute inset-y-0 w-full pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.02) 20%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0.02) 80%, transparent 100%)",
            animation: "shimmerLeftToRight 3s infinite linear",
          }}
        />
      </div>

      {/* ── Circular Progress Bar (Clean, Balanced, No Square Artifacts) ── */}
      <div className="relative z-10 flex items-center justify-center">
        {/* Soft, perfectly circular ambient aura (no square bounding box) */}
        <div className="absolute w-12 h-12 rounded-full bg-white/[0.03] blur-md pointer-events-none" />

        <svg
          className="w-11 h-11 -rotate-90 transform overflow-visible"
          viewBox="0 0 48 48"
          fill="none"
        >
          {/* Subtle Background Track */}
          <circle
            cx="24"
            cy="24"
            r={radius}
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="2.5"
          />
          {/* Clean, Non-Glare Liquid White Progress Arc */}
          <circle
            cx="24"
            cy="24"
            r={radius}
            stroke="rgba(255, 255, 255, 0.95)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{
              transition: "stroke-dashoffset 0.35s ease-out",
            }}
          />
        </svg>
      </div>

      {/* Animation keyframes (Strictly Left to Right) */}
      <style>{`
        @keyframes shimmerLeftToRight {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .neamx-generation-shimmer { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
