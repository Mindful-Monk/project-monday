import React from 'react';

/**
 * High-performance, GPU-friendly ambient background.
 * Uses soft radial gradients (no expensive blur filter) animated with
 * compositor-only CSS transforms (.glow-blob in globals.css) and a lightweight
 * pre-rendered noise tile instead of an SVG feTurbulence filter.
 * Pinned as `fixed inset-0` to remain locked to the viewport with zero scroll seams.
 */
export const DynamicBackground: React.FC = React.memo(function DynamicBackground() {
    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
            {/* Subtle Grid Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-50" />

            {/* Glow Blob 1: Top-Right (Pink/Magenta) */}
            {/* <div
                className="glow-blob glow-blob-1 absolute -top-[22%] -right-[16%] w-[760px] h-[760px] rounded-full"
                style={{ background: 'radial-gradient(circle, rgba(255,45,135,0.08) 0%, rgba(255,143,190,0.04) 38%, transparent 68%)' }}
            /> */}

            {/* Glow Blob 2: Mid-Left (Purple/Indigo) */}
            {/* <div
                className="glow-blob glow-blob-2 absolute top-[14%] -left-[16%] w-[710px] h-[710px] rounded-full"
                style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.065) 0%, rgba(99,102,241,0.03) 38%, transparent 68%)' }}
            /> */}

            {/* Glow Blob 3: Bottom-Center (Magenta/Violet) */}
            {/* <div
                className="glow-blob glow-blob-3 absolute -bottom-[18%] left-[14%] w-[980px] h-[780px] rounded-full"
                style={{ background: 'radial-gradient(ellipse, rgba(255,45,135,0.055) 0%, rgba(139,92,246,0.035) 35%, transparent 68%)' }}
            /> */}

            {/* Noise Texture Overlay — small pre-rendered tile instead of live SVG feTurbulence filter */}
            <div className="absolute inset-0 opacity-[0.035] bg-[url('/noise.png')] bg-repeat" />
        </div>
    );
});

export default DynamicBackground;
