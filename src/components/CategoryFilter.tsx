import React from 'react';
import { youtubeCategories } from '../types';

interface CategoryFilterProps {
    onCategoryClick: (category: string) => void;
    activeCategory?: string;
    leading?: React.ReactNode;
    centered?: boolean;
}
const CategoryFilter: React.FC<CategoryFilterProps> = ({
    onCategoryClick,
    activeCategory = 'all',
    leading,
    centered = false,
}) => {
    return (
        <div
            className="overflow-x-auto pb-1"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
            <div className={`flex w-max min-w-full items-center gap-2 ${centered ? 'justify-center' : 'justify-start'}`}>
            {leading}
            {youtubeCategories.map((category, index) => {
                const isActive = activeCategory === category;
                return (
                    <button
                        key={index}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => onCategoryClick(category)}
                        style={{
                            flexShrink: 0,
                            padding: '6px 14px',
                            borderRadius: '9999px',
                            fontSize: 'var(--text-sm)',
                            fontWeight: 500,
                            letterSpacing: '-0.01em',
                            cursor: 'pointer',
                            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                            border: '1px solid',
                            borderColor: isActive
                                ? 'rgba(255,255,255,0.12)'
                                : 'rgba(255,255,255,0.04)',
                            background: isActive
                                ? 'rgba(255, 255, 255, 0.07)'
                                : 'rgba(255, 255, 255, 0.02)',
                            color: isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.55)',
                            backdropFilter: 'blur(12px)',
                            WebkitBackdropFilter: 'blur(12px)',
                            boxShadow: isActive
                                ? '0 4px 12px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255,255,255,0.08)'
                                : 'none',
                            whiteSpace: 'nowrap',
                        }}
                        onMouseEnter={e => {
                            if (!isActive) {
                                const el = e.currentTarget as HTMLButtonElement;
                                el.style.background = 'rgba(255, 255, 255, 0.05)';
                                el.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                                el.style.color = 'rgba(255, 255, 255, 0.8)';
                            }
                        }}
                        onMouseLeave={e => {
                            if (!isActive) {
                                const el = e.currentTarget as HTMLButtonElement;
                                el.style.background = 'rgba(255, 255, 255, 0.02)';
                                el.style.borderColor = 'rgba(255, 255, 255, 0.04)';
                                el.style.color = 'rgba(255, 255, 255, 0.55)';
                            }
                        }}
                    >
                        {isActive && (
                            <span

                            />
                        )}
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                    </button>
                );
            })}
            </div>
        </div>
    );
};

export default CategoryFilter;
