import React, { useState } from 'react';

const BuyCreditsButton = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const handleClick = () => {
    console.log('Buy Credits clicked');
    // Add your click handler logic here
  };

  return (
    <div className="flex items-center justify-center mt-3">
      <button
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        className={`
          relative inline-flex items-center px-6 py-3.5 rounded-2xl 
          bg-gradient-to-br from-gray-800/95 to-gray-900/95 
          backdrop-blur-lg shadow-2xl border border-gray-700/50
          transition-all duration-300 ease-out
          hover:shadow-purple-500/25 hover:shadow-2xl
          hover:border-purple-400/30 hover:scale-105
          active:scale-95 active:shadow-lg
          focus:outline-none focus:ring-2 focus:ring-purple-400/50 focus:ring-offset-2 focus:ring-offset-transparent
          ${isHovered ? 'transform translate-y-[-2px]' : ''}
          ${isPressed ? 'transform translate-y-[1px]' : ''}
        `}
      >
        {/* Enhanced glass reflection effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/8 via-white/3 to-transparent rounded-2xl"></div>
        
        {/* Inner glow with animation */}
        <div className={`
          absolute inset-0 bg-gradient-to-br from-purple-500/15 to-pink-500/15 rounded-2xl
          transition-opacity duration-300
          ${isHovered ? 'opacity-100' : 'opacity-70'}
        `}></div>
        
        {/* Shimmer effect on hover */}
        <div className={`
          absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent rounded-2xl
          transition-transform duration-700 ease-out
          ${isHovered ? 'transform translate-x-full' : 'transform -translate-x-full'}
        `}></div>
        
        {/* Content */}
        <div className="relative flex items-center space-x-2">
          {/* Credit icon */}
          <svg 
            className={`w-5 h-5 transition-transform duration-300 ${isHovered ? 'scale-110' : ''}`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              className="stroke-current bg-gradient-to-r from-purple-400 via-pink-400 to-purple-300 bg-clip-text text-transparent"
            />
          </svg>
          
          <span className={`
            bg-gradient-to-r from-purple-400 via-pink-400 to-purple-300 bg-clip-text text-transparent 
            font-semibold text-base tracking-wide
            transition-all duration-300
            ${isHovered ? 'tracking-wider' : ''}
          `}>
            Buy Credits
          </span>
          
          {/* Arrow icon */}
          <svg 
            className={`
              w-4 h-4 ml-1 transition-all duration-300
              ${isHovered ? 'transform translate-x-1 scale-110' : ''}
            `}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M9 5l7 7-7 7"
              className="stroke-current bg-gradient-to-r from-purple-400 via-pink-400 to-purple-300 bg-clip-text text-transparent"
            />
          </svg>
        </div>
        
        {/* Enhanced outer glow with hover effect */}
        <div className={`
          absolute inset-0 bg-gradient-to-br from-purple-500/25 to-pink-500/25 rounded-2xl blur-xl -z-10
          transition-all duration-300
          ${isHovered ? 'blur-2xl opacity-100 scale-110' : 'opacity-60'}
        `}></div>
        
        {/* Additional glow ring */}
        <div className={`
          absolute inset-0 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-2xl blur-sm -z-10
          transition-all duration-300
          ${isHovered ? 'opacity-100 scale-105' : 'opacity-0'}
        `}></div>
      </button>
    </div>
  );
};

export default BuyCreditsButton;