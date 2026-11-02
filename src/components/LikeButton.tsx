"use client";

import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useToast } from '@/context/ToastContext';

interface LikeButtonProps {
    imageId: string;
    initialLiked: boolean;
    initialCount: number;
    onLikeChange?: (liked: boolean, likeCount: number) => void;
    /** 'card' = compact icon on hover overlay | 'modal' = larger button in sidebar */
    variant?: 'card' | 'modal';
}

const LikeButton: React.FC<LikeButtonProps> = ({
    imageId,
    initialLiked,
    initialCount,
    onLikeChange,
    variant = 'card',
}) => {
    const { data: session, status } = useSession();
    const toast = useToast();
    const [liked, setLiked] = useState(initialLiked);
    const [count, setCount] = useState(initialCount);
    const [loading, setLoading] = useState(false);
    const [animating, setAnimating] = useState(false);

    const handleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();

        if (status !== 'authenticated') {
            toast.showError('Sign in to like images');
            return;
        }

        if (loading) return;

        // Optimistic update
        const newLiked = !liked;
        const newCount = newLiked ? count + 1 : Math.max(0, count - 1);
        setLiked(newLiked);
        setCount(newCount);
        onLikeChange?.(newLiked, newCount);

        // Trigger pop animation
        setAnimating(true);
        setTimeout(() => setAnimating(false), 350);

        setLoading(true);
        try {
            const res = await fetch('/api/likeImage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ imageId }),
            });

            const data = await res.json();

            if (!data.success) {
                // Rollback on failure
                setLiked(liked);
                setCount(count);
                onLikeChange?.(liked, count);
                toast.showError('Failed to like image');
            } else {
                // Sync with server truth
                setLiked(data.liked);
                setCount(data.likeCount);
                onLikeChange?.(data.liked, data.likeCount);
            }
        } catch {
            // Rollback on network error
            setLiked(liked);
            setCount(count);
            onLikeChange?.(liked, count);
        } finally {
            setLoading(false);
        }
    };

    if (variant === 'modal') {
        return (
            <button
                type="button"
                onClick={handleLike}
                aria-label={liked ? 'Unlike image' : 'Like image'}
                aria-pressed={liked}
                aria-busy={loading}
                disabled={loading}
                className="flex min-h-11 items-center justify-center gap-2 w-full px-4 py-2.5 rounded-[10px] font-medium text-xs transition-colors duration-150 border cursor-pointer disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-300 motion-reduce:transition-none"
                style={{
                    background: liked
                        ? 'rgba(255, 45, 135, 0.12)'
                        : 'transparent',
                    borderColor: liked
                        ? 'rgba(255, 45, 135, 0.35)'
                        : 'rgba(255,255,255,0.08)',
                    color: liked ? '#FF2D87' : 'rgba(255,255,255,0.6)',
                    justifyContent: 'center',
                }}
            >
                <Heart
                    size={16}
                    fill={liked ? '#FF2D87' : 'none'}
                    stroke={liked ? '#FF2D87' : 'currentColor'}
                    strokeWidth={2}
                    style={{
                        transform: animating ? 'scale(1.4)' : 'scale(1)',
                        transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }}
                />
                <span>{liked ? 'Liked' : 'Like'}</span>
                {count > 0 && (
                    <span
                        className="px-1.5 py-0.5 rounded-md text-xs font-medium tabular-nums"
                        style={{
                            background: liked ? 'rgba(255,45,135,0.15)' : 'rgba(255,255,255,0.06)',
                            color: liked ? '#FF2D87' : 'rgba(255,255,255,0.4)',
                        }}
                    >
                        {count >= 1000 ? `${(count / 1000).toFixed(1)}k` : count}
                    </span>
                )}
            </button>
        );
    }

    // Card variant — compact icon shown in hover overlay
    return (
        <button
            onClick={handleLike}
            aria-label={liked ? 'Unlike' : 'Like'}
            className="flex items-center gap-1 cursor-pointer transition-all duration-200"
            style={{
                padding: '5px 8px',
                borderRadius: '20px',
                background: liked
                    ? 'rgba(255, 45, 135, 0.25)'
                    : 'rgba(0,0,0,0.5)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: liked
                    ? '1px solid rgba(255,45,135,0.5)'
                    : '1px solid rgba(255,255,255,0.15)',
            }}
        >
            <Heart
                size={12}
                fill={liked ? '#FF2D87' : 'none'}
                stroke={liked ? '#FF2D87' : 'white'}
                strokeWidth={2.5}
                style={{
                    transform: animating ? 'scale(1.5)' : 'scale(1)',
                    transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    filter: liked ? 'drop-shadow(0 0 4px rgba(255,45,135,0.7))' : 'none',
                }}
            />
            {count > 0 && (
                <span
                    className="text-xs font-bold leading-none"
                    style={{ color: liked ? '#FF2D87' : 'rgba(255,255,255,0.85)' }}
                >
                    {count >= 1000 ? `${(count / 1000).toFixed(1)}k` : count}
                </span>
            )}
        </button>
    );
};

export default LikeButton;
