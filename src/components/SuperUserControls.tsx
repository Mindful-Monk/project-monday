import React, { useState } from 'react';
import axios from 'axios';
import { ImageData, youtubeCategories } from '@/types';
import { Shield, Eye, Lock, Globe, Tag, Pin, PinOff, Loader2 } from 'lucide-react';

interface SuperUserControlsProps {
    image: ImageData;
    onUpdate?: () => void;
}

const SuperUserControls: React.FC<SuperUserControlsProps> = ({ 
    image, 
    onUpdate 
}) => {
    const [pinLoading, setPinLoading] = useState(false);
    const isPinned = (image.pinnedOrder ?? 0) > 0;

    const handleShowInExploreToggle = async (newValue: boolean) => {
        try {
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/superUserActions/showInExplore`, {
                imageId: image._id,
                showInExplore: newValue,
            });
            onUpdate?.();
        } catch (err) {
            console.error('Error updating:', err);
        }
    };

    const handlePin = async () => {
        setPinLoading(true);
        try {
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/superUserActions/pinImage`, {
                imageId: image._id,
                unpin: isPinned,
            });
            onUpdate?.();
        } catch (err) {
            console.error('Error pinning image:', err);
        } finally {
            setPinLoading(false);
        }
    };

    const handleCategoryChange = async (category: string, isChecked: boolean) => {
        const currentCategories = image.category || [];
        
        let newCategories;
        if (isChecked) {
            newCategories = currentCategories.includes(category) 
                ? currentCategories 
                : [...currentCategories, category];
        } else {
            newCategories = currentCategories.filter(cat => cat !== category);
        }
        
        try {
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/superUserActions/updateCategory`, {
                imageId: image._id,
                categories: newCategories,
            });
            onUpdate?.();
        } catch (err) {
            console.error('Error updating categories:', err);
        }
    };

    return (
        <div className="mt-4 p-4 rounded-2xl border border-white/[0.06] bg-white/[0.01] space-y-4 shadow-inner">
            {/* Header / Title */}
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#FF2D87] font-bold">
                <Shield size={12} />
                <span>Admin Controls</span>
            </div>

            {/* Pin to Top Row */}
            <button
                onClick={handlePin}
                disabled={pinLoading}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                    isPinned
                        ? 'bg-amber-500/10 border-amber-500/25 hover:bg-amber-500/15'
                        : 'bg-black/30 border-white/[0.05] hover:bg-white/[0.02] hover:border-white/[0.08]'
                }`}
            >
                <div className="flex items-center gap-2">
                    {pinLoading ? (
                        <Loader2 size={14} className="animate-spin text-zinc-400" />
                    ) : isPinned ? (
                        <PinOff size={14} className="text-amber-400" />
                    ) : (
                        <Pin size={14} className="text-zinc-400" />
                    )}
                    <span className={`text-[11px] font-medium ${
                        isPinned ? 'text-amber-300' : 'text-zinc-300'
                    }`}>
                        {isPinned ? `Pinned #${image.pinnedOrder}` : 'Pin to Top'}
                    </span>
                </div>
                {isPinned && (
                    <span className="text-[10px] font-semibold text-amber-500/70 uppercase tracking-wider">
                        Unpin
                    </span>
                )}
            </button>

            {/* Quick Actions Row */}
            <div className="grid grid-cols-2 gap-3">
                {/* Explore Toggle Card */}
                <label 
                    htmlFor="showExploreImageToggle" 
                    className="flex items-center justify-between p-2.5 rounded-xl border border-white/[0.05] bg-black/30 cursor-pointer hover:bg-white/[0.02] hover:border-white/[0.08] transition-all duration-200"
                >
                    <div className="flex items-center gap-2">
                        <Eye size={14} className="text-zinc-400" />
                        <span className="text-[11px] font-medium text-zinc-300">Show in Explore</span>
                    </div>
                    <input
                        type="checkbox"
                        id="showExploreImageToggle"
                        checked={image.showInExplore}
                        onChange={(e) => handleShowInExploreToggle(e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-white/20 bg-white/[0.03] text-[#FF2D87] focus:ring-0 cursor-pointer accent-[#FF2D87]"
                    />
                </label>

                {/* Privacy Badge Card */}
                <div className="flex items-center justify-between p-2.5 rounded-xl border border-white/[0.05] bg-black/30">
                    <div className="flex items-center gap-2">
                        {image.isPrivate ? (
                            <Lock size={14} className="text-red-400" />
                        ) : (
                            <Globe size={14} className="text-green-400" />
                        )}
                        <span className="text-[11px] font-medium text-zinc-300">Visibility</span>
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                        image.isPrivate 
                            ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                            : 'bg-green-500/10 text-green-400 border-green-500/20'
                    }`}>
                        {image.isPrivate ? "Private" : "Public"}
                    </span>
                </div>
            </div>
            
            {/* Categories Section */}
            <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                    <Tag size={12} className="text-zinc-500" />
                    <span>Categories</span>
                </div>

                <div className="max-h-36 overflow-y-auto border border-white/[0.06] rounded-xl p-2 bg-black/40 scrollbar-thin scrollbar-thumb-white/10">
                    {youtubeCategories.map((category) => {
                        const isChecked = image.category?.includes(category) || false;
                        return (
                            <label
                                key={category} 
                                htmlFor={`category-${category}`}
                                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors duration-150 ${
                                    isChecked ? 'bg-white/[0.03]' : 'hover:bg-white/[0.01]'
                                }`}
                            >
                                <span className={`text-xs ${isChecked ? 'text-white font-medium' : 'text-zinc-400'}`}>
                                    {category.charAt(0).toUpperCase() + category.slice(1)}
                                </span>
                                <input
                                    type="checkbox"
                                    id={`category-${category}`}
                                    checked={isChecked}
                                    onChange={(e) => handleCategoryChange(category, e.target.checked)}
                                    className="w-3.5 h-3.5 rounded border-white/20 bg-white/[0.03] text-[#FF2D87] focus:ring-0 cursor-pointer accent-[#FF2D87]"
                                />
                            </label>
                        );
                    })}
                </div>
                
                {image.category && image.category.length > 0 && (
                    <div className="px-1">
                        <p className="text-[10px] text-zinc-500 leading-snug">
                            <span className="font-semibold text-zinc-400">Selected:</span> {image.category.map(cat => cat.charAt(0).toUpperCase() + cat.slice(1)).join(', ')}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SuperUserControls;