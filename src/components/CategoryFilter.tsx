import React from 'react';
import { youtubeCategories } from '../types';

interface CategoryFilterProps {
    onCategoryClick: (category: string) => void;
    activeCategory?: string;
}

const categoryEmojis: Record<string, string> = {
    all: '✦',
    gaming: '🎮',
    vlogs: '🎥',
    fitness: '💪',
    education: '📚',
    sports: '⚽',
    'news & politics': '📰',
    entertainment: '🎭',
    science: '🔬',
    tutorials: '🛠️',
    business: '💼',
    finance: '📈',
    documentary: '🎬',
};

const CategoryFilter: React.FC<CategoryFilterProps> = ({
    onCategoryClick,
    activeCategory = 'all'
}) => {
    return (
        <div
            className="flex gap-2 overflow-x-auto pb-1"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
            {youtubeCategories.map((category, index) => {
                const isActive = activeCategory === category;
                return (
                    <button
                        key={index}
                        onClick={() => onCategoryClick(category)}
                        style={{
                            flexShrink: 0,
                            padding: '6px 16px',
                            borderRadius: '9999px',
                            fontSize: '0.8125rem',
                            fontWeight: 500,
                            letterSpacing: '0.01em',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            border: isActive
                                ? '1px solid rgba(139,92,246,0.7)'
                                : '1px solid rgba(255,255,255,0.08)',
                            background: isActive
                                ? 'linear-gradient(135deg, rgba(139,92,246,0.35) 0%, rgba(109,40,217,0.25) 100%)'
                                : 'rgba(255,255,255,0.04)',
                            color: isActive ? '#c4b5fd' : '#9ca3af',
                            backdropFilter: 'blur(12px)',
                            WebkitBackdropFilter: 'blur(12px)',
                            boxShadow: isActive
                                ? '0 0 16px rgba(139,92,246,0.25), inset 0 1px 0 rgba(255,255,255,0.08)'
                                : 'none',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {/* <span style={{ marginRight: '5px', fontSize: '0.75rem' }}>
                            {categoryEmojis[category] ?? '•'}
                        </span> */}
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                    </button>
                );
            })}
        </div>
    );
};

export default CategoryFilter;