"use client"
import React, { useState } from 'react';
import { Pencil, WandSparkles, Download } from 'lucide-react';
import handleDownload from '@/lib/handleDownload'
import { useRouter } from 'next/navigation';

const GeneratedImgBtns = ({ generatedOriginalImage }: any) => {
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);
  const router = useRouter();

  function handleEditBtn() {
    router.push(`/dashboard/thumbnail-edit?img=${generatedOriginalImage}`);
  }

  function handleEnhanceBtn() {
    router.push(`/dashboard/thumbnail-enhance?img=${generatedOriginalImage}`);
  }

  const buttons = [
    {
      id: 'edit',
      icon: Pencil,
      tooltip: 'Edit',
      onClick: handleEditBtn
    },
    {
      id: 'enhance',
      icon: WandSparkles,
      tooltip: 'Enhance',
      onClick: handleEnhanceBtn
    },
    {
      id: 'download',
      icon: Download,
      tooltip: 'Download',
      onClick: () => handleDownload(generatedOriginalImage)
    }
  ];

  return (
    <div className='flex justify-between mt-6 items-center'>
      <div></div>
      <div className='flex gap-5 relative'>
        {buttons.map((button) => {
          const Icon = button.icon;
          return (
            <div key={button.id} className='relative'>
              <button
                className='group relative flex items-center justify-center bg-gray-100 dark:bg-white/10 backdrop-blur-md hover:bg-gray-200 dark:hover:bg-white/20 transition-all duration-300 p-3 rounded-xl text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white border border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20 hover:scale-105 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-white/10 cursor-pointer'
                onClick={button.onClick}
                onMouseEnter={() => setHoveredButton(button.id)}
                onMouseLeave={() => setHoveredButton(null)}
                aria-label={button.tooltip}
              >
                <Icon className="w-5 h-5" />

                {/* Tooltip */}
                <div
                  className={`absolute -top-12 left-1/2 transform -translate-x-1/2 px-3 py-2 bg-gray-900 dark:bg-gray-800 text-white text-sm rounded-lg whitespace-nowrap transition-all duration-200 pointer-events-none z-20 ${hoveredButton === button.id
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-1'
                    }`}
                >
                  {button.tooltip}
                  {/* Tooltip arrow */}
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900 dark:border-t-gray-800"></div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GeneratedImgBtns;