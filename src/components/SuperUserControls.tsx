import React from 'react';
import axios from 'axios';
import { ImageData, youtubeCategories } from '@/types';

interface SuperUserControlsProps {
    image: ImageData;
    onUpdate?: () => void;
}

const SuperUserControls: React.FC<SuperUserControlsProps> = ({ 
    image, 
    onUpdate 
}) => {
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
        <>
            <div className="flex items-center gap-2">
                <label htmlFor="showExploreImageToggle" className="text-sm font-medium">
                    Show Explore Image:
                </label>
                <input
                    type="checkbox"
                    id="showExploreImageToggle"
                    checked={image.showInExplore}
                    onChange={(e) => handleShowInExploreToggle(e.target.checked)}
                />
            </div>
            
            <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Is Private:</h3>
                <p className="text-gray-900 dark:text-white">
                    {image.isPrivate ? "true" : "false"}
                </p>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">Categories:</label>
                <div className="max-h-40 overflow-y-auto border rounded-md p-2 bg-gray-50 dark:bg-gray-800">
                    {youtubeCategories.map((category) => (
                        <div key={category} className="flex items-center gap-2 py-1">
                            <input
                                type="checkbox"
                                id={`category-${category}`}
                                checked={image.category?.includes(category) || false}
                                onChange={(e) => handleCategoryChange(category, e.target.checked)}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <label 
                                htmlFor={`category-${category}`} 
                                className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
                            >
                                {category}
                            </label>
                        </div>
                    ))}
                </div>
                
                {image.category && image.category.length > 0 && (
                    <div className="mt-2">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Selected: {image.category.join(', ')}
                        </p>
                    </div>
                )}
            </div>
        </>
    );
};

export default SuperUserControls;