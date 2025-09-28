import React from 'react';
import { youtubeCategories } from '../types';

interface CategoryFilterProps {
    onCategoryClick: (category: string) => void;
    activeCategory?: string;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({ 
    onCategoryClick, 
    activeCategory = 'all' 
}) => {
    return (
        <div className="flex  gap-2 justify-around overflow-x-scroll">
            {youtubeCategories.map((category, index) => (
                <div
                    key={index}
                    className={`md:text-base text-sm border rounded-4xl w-fit p-2 px-4 max-h-fit min-w-fit transition-colors duration-200 cursor-pointer ${
                        activeCategory === category 
                            ? 'bg-blue-100 dark:bg-blue-900 border-blue-300 dark:border-blue-700' 
                            : 'bg-zinc-100/50 dark:bg-zinc-950 hover:bg-zinc-200 dark:hover:bg-zinc-900'
                    }`}
                    onClick={() => onCategoryClick(category)}
                >
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                </div>
            ))}
        </div>
    );
};

export default CategoryFilter;