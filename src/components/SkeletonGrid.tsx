"use client";

import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Masonry skeleton grid using shadcn <Skeleton />.
 *
 * Each skeleton uses aspect-ratio: 16/9 (YouTube thumbnail standard) so its
 * dimensions exactly match the real ImageCard before images load.
 * Items are distributed round-robin across columns to match MasonryGrid.
 */

interface SkeletonGridProps {
    count?: number;
    columns?: number;
}

const SkeletonGrid: React.FC<SkeletonGridProps> = ({ count = 12, columns = 3 }) => {
    // Round-robin — same logic as MasonryGrid
    const cols: number[][] = Array.from({ length: columns }, () => []);
    Array.from({ length: count }, (_, i) => i).forEach((i) => {
        cols[i % columns].push(i);
    });

    return (
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
            {cols.map((col, ci) => (
                <div
                    key={ci}
                    style={{
                        flex: '1 1 0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem',
                        minWidth: 0,
                    }}
                >
                    {col.map((idx) => (
                        <Skeleton
                            key={idx}
                            className="w-full rounded-xl bg-white/5 border border-white/[0.08]"
                            style={{ aspectRatio: '16 / 9' }}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
};

export default SkeletonGrid;
