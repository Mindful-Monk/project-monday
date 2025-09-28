import React, { useState } from 'react';

import { Pencil, WandSparkles, ArrowDownToLine } from 'lucide-react';

import handleDownload from '@/lib/handleDownload'
import { redirect } from 'next/navigation';

const GeneratedImgBtns = ({generatedOriginalImage}:any) => {
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);

  function handleEditBtn(){
    // console.log("This is url: ", generatedOriginalImage)
    redirect(`/dashboard/thumbnail-edit?img=${generatedOriginalImage}`);
  }

  function handleEnhanceBtn(){
    // console.log("This is url: ", generatedOriginalImage)
    redirect(`/dashboard/thumbnail-enhance?img=${generatedOriginalImage}`);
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
      icon: ArrowDownToLine,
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
                className='group relative flex items-center justify-center bg-white/10 backdrop-blur-md hover:bg-white/20 transition-all duration-300 p-2 rounded-xl text-white/80 hover:text-white border hover:cursor-pointer border-white/10 hover:border-white/20 hover:scale-105 hover:shadow-lg hover:shadow-white/10'
                onClick={button.onClick}
                onMouseEnter={() => setHoveredButton(button.id)}
                onMouseLeave={() => setHoveredButton(null)}
              >
                <Icon className="w-5 h-5" />
                
                {/* Tooltip */}
                <div 
                  className={`absolute -top-12 left-1/2 transform -translate-x-1/2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg whitespace-nowrap transition-all duration-200 pointer-events-none ${
                    hoveredButton === button.id 
                      ? 'opacity-100 translate-y-0' 
                      : 'opacity-0 translate-y-1'
                  }`}
                >
                  {button.tooltip}
                  {/* Tooltip arrow */}
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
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