import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, ArrowRight, Zap } from 'lucide-react';
import Link from 'next/link';

const UpdatePopup2 = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);

  // Current version - update this when you have a new version
  const CURRENT_VERSION = '2.2.2';
  const STORAGE_KEY = 'update_popup_last_shown_version';

  // Featured update
  const featuredUpdate = {
    id: 'image-edit',
    title: 'Image Edit',
    subtitle: 'Edit your image with just your words',
    // description: 'We rebuilt keyword research from the ground up. NeamX Keyword Generator doesn\'t just suggest words — it understands search intent, audience behavior, and trending topics. Every result is powered by real-time data and advanced AI analysis.',
    // highlights: [
    //   'Real-time data analysis',
    //   'Advanced AI-powered insights',
    //   'Search intent understanding',
    //   'Hidden opportunity discovery'
    // ],
    video: '/demoVdo/image edit demo.mov',
    thumbnail: '/demoVdo/V2demoshow1.jpg'
  };

  // Check screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Check if popup should be shown based on version
  const shouldShowPopup = () => {
    // In artifacts, we'll show popup by default for demo purposes
    // return true;

    // Production version:
    try {
      const lastShownVersion = localStorage.getItem(STORAGE_KEY);
      return !lastShownVersion || lastShownVersion !== CURRENT_VERSION;
    } catch (error) {
      return true;
    }
  };

  // Mark popup as shown for current version
  const markPopupAsShown = () => {
    // In artifacts, we'll skip localStorage
    // In production, uncomment the localStorage logic below

    // Production version:
    try {
      localStorage.setItem(STORAGE_KEY, CURRENT_VERSION);
    } catch (error) {
      console.warn('Could not save popup state to localStorage');
    }
  };

  // Initialize popup visibility
  useEffect(() => {
    if (shouldShowPopup()) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: any) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        closePopup();
      }
    };

    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isVisible]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (event: any) => {
      if (event.key === 'Escape') {
        closePopup();
      }
    };

    if (isVisible) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isVisible]);

  const closePopup = () => {
    setIsVisible(false);
    markPopupAsShown();
  };

  const handleTryNow = () => {
    // Handle try now action
    // console.log('Try now clicked');
   window.location.href = 'https://neamx.com/dashboard/image-edit';
    closePopup();
  };

  // Demo function to simulate version update
  const simulateVersionUpdate = () => {
    setIsVisible(false);
    setTimeout(() => setIsVisible(true), 500);
  };

  if (!isVisible) {
    return (
      <div >

      </div>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity duration-300"
        style={{ animation: 'fadeIn 0.3s ease-out' }}
      />

      {/* Popup */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          ref={popupRef}
          className={`relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden ${isMobile ? 'max-h-[90vh]' : 'max-h-[80vh]'
            }`}
          style={{
            animation: 'slideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
          {/* Close Button */}
          <button
            onClick={closePopup}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors z-10"
          >
            <X size={20} />
          </button>

          {/* Content */}
          <div className="flex flex-col h-full overflow-y-auto">
            {/* Header */}
            <div className="text-center px-6 pt-8 pb-4">
              {/* <div className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full mb-4">
                <Sparkles size={16} className="text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  What's New • v{CURRENT_VERSION}
                </span>
              </div> */}

              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {featuredUpdate.title}
                <span className="relative text-lg m-4 font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 dark:from-blue-300 dark:via-purple-300 dark:to-indigo-300 bg-clip-text text-transparent tracking-wide">
                                    Beta
                                </span>
              </h1>

              <p className="text-lg text-gray-600 dark:text-gray-300">
                {featuredUpdate.subtitle}
              </p>
            </div>

            {/* Video/Image Section */}
            <div className="px-6 mb-6">
              <div className="relative aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800">
                <div className="absolute inset-0 flex items-center justify-center">
                  <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                    poster={featuredUpdate.thumbnail}
                  >
                    <source src={featuredUpdate.video} type="video/mp4" />
                    {/* Fallback for when video doesn't load */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <div className="text-center text-white">
                        <Zap size={48} className="mx-auto mb-4" />
                        <h3 className="text-xl font-bold">Image Edit</h3>
                        <p className="text-blue-100">Edit images with your words</p>
                      </div>
                    </div>
                  </video>
                </div>

                {/* Overlay gradient for better text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
              </div>
            </div>

            {/* Description */}
            {/* <div className="px-6 mb-6"> */}
            {/* <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                {featuredUpdate.description}
              </p> */}

            {/* Highlights */}
            {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {featuredUpdate.highlights.map((highlight, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {highlight}
                    </span>
                  </div>
                ))}
              </div> */}
            {/* </div> */}

            {/* Action Buttons */}
            <div className="px-6 pb-6 mt-auto">
              <div className={`flex gap-4 w-full ${isMobile ? 'flex-col' : 'flex-row'}`}>
                {/* Primary Action Button */}
                <div
                  className={`group relative overflow-hidden ${isMobile ? 'w-full' : 'flex-1'}`}
                  // target="_blank"
                  // rel="noopener noreferrer"
                >
                  <button onClick={handleTryNow} className="w-full px-8 py-4 bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 hover:from-blue-700 hover:via-blue-800 hover:to-blue-900 text-white rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] relative z-10">
                    <span className="text-base">Try Now</span>
                    <ArrowRight size={20} className="transition-transform duration-300 group-hover:translate-x-1" />
                    
                     </button>
                </div>

                {/* Secondary Action Button */}
                <button
                  onClick={closePopup}
                  className={`px-8 py-4 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 rounded-xl font-semibold transition-all duration-300 border-2 border-blue-200 dark:border-blue-800 hover:border-blue-300 dark:hover:border-blue-700 transform hover:scale-[1.01] active:scale-[0.99] ${
                    isMobile ? 'w-full' : 'flex-1'
                  }`}
                >
                  <span className="text-base">Got it</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </>
  );
};

export default UpdatePopup2;