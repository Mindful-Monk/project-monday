import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, ArrowRight, ChevronRight, Video, FileText, Mic, Layers, Zap, Palette, Volume2, ChevronLeft, BadgeDollarSign, LayoutDashboard, Sun, Dot, Radar, MessageCircle, Wrench } from 'lucide-react';
import Link from 'next/link';

const UpdatePopup = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [showFeatureDetail, setShowFeatureDetail] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);

  // Current version - update this when you have a new version
  const CURRENT_VERSION = '2.2.2';
  const STORAGE_KEY = 'update_popup_last_shown_version';

  // Feature data
  const features = [
    {
      id: 'keyword-generator',
      title: 'AI Keyword Generator - New',
      icon: Zap,
      description: 'We rebuilt keyword research from the ground up. NeamX Keyword Generator doesn’t just suggest words — it understands search intent, audience behavior, and trending topics. Every result is powered by real-time data and advanced AI analysis, helping you uncover hidden opportunities and rank faster. This isn’t just keyword research — it’s your growth engine.',
      content: {
        type: 'video',
        src: '/demoVdo/keywordgeneratordemo.mp4',
        thumbnail: '/demoVdo/V2demoshow1.jpg'
      }
    },
    {
      id: 'ai-chatbot-support',
      title: 'AI Chatbot Support',
      icon: MessageCircle,
      description: 'Get instant answers anytime with our new AI-powered support chatbot. Whether you need guidance on features, billing, or best practices, NeamX Chatbot is here to assist you directly within the platform.',
      content: {
        type: 'list',
        details: [
          '24/7 instant support for common questions',
          'Seamless integration within the NeamX dashboard',
          'Smart guidance for using tools and features effectively',
          'Continuously learning to provide more accurate help over time'
        ]
      }
    },
    {
      id: 'minor-improvements',
      title: 'Minor Improvements',
      icon: Wrench,
      description: 'We’ve made several enhancements to improve your overall experience:',
      content: {
        type: 'text',
        details: [
          'Our thumbnail generator just got more smarter. Better context understanding and sharper visuals',
          'Dedicated feedback and feature request option to shape future updates',
          'New Help Center to quickly answer your questions',
          'Some improvements in UI for a smoother and more intuitive workflow'
        ]
      }
    },
  ];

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
    // In production, uncomment the localStorage logic below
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
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event:any) => {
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
    const handleEscape = (event:any) => {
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
    setShowFeatureDetail(false);
    markPopupAsShown();
  };

  const handleFeatureSelect = (index:any) => {
    setSelectedFeature(index);
    if (isMobile) {
      setShowFeatureDetail(true);
    }
  };

  const handleBackToList = () => {
    setShowFeatureDetail(false);
  };

  // Demo function to simulate version update
  const simulateVersionUpdate = () => {
    setIsVisible(false);
    setSelectedFeature(0);
    setShowFeatureDetail(false);
    setTimeout(() => setIsVisible(true), 500);
  };

  if (!isVisible) {
    return (
      // <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      //   <div className="container mx-auto px-4 py-8">
      //     <div className="max-w-md mx-auto">
      //       <div className="p-6 rounded-lg border bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
      //         <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
      //           Demo Controls
      //         </h2>
      //         <div className="space-y-3">
      //           <button
      //             onClick={simulateVersionUpdate}
      //             className="w-full px-4 py-2 rounded-lg border border-blue-300 dark:border-blue-600 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900 transition-colors"
      //           >
      //             Show Update Popup
      //           </button>
      //         </div>
      //         <div className="mt-4 p-3 rounded-lg text-sm bg-gray-100 dark:bg-gray-700">
      //           <p className="font-medium text-gray-700 dark:text-gray-300">
      //             Current Version: {CURRENT_VERSION}
      //           </p>
      //           <p className="text-xs mt-1 text-gray-500 dark:text-gray-400">
      //             Popup will only show once per version
      //           </p>
      //         </div>
      //       </div>
      //     </div>
      //   </div>
      // </div>
      <div></div>
    );
  }

  const currentFeature = features[selectedFeature];
  const IconComponent = currentFeature.icon;

  return (
    <div className="md:min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/30 bg-opacity-50 backdrop-blur-sm z-50 transition-opacity duration-300"
        style={{ animation: 'fadeIn 0.3s ease-out' }}
      />
      
      {/* Popup */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
        <div
          ref={popupRef}
          className={`relative w-full mx-auto rounded-lg sm:rounded-2xl shadow-2xl border bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 transition-all duration-300 ${
            isMobile 
              ? 'h-fit max-h-none rounded-none sm:rounded-lg sm:max-h-fit sm:h-auto' 
              : 'max-w-6xl h-[80vh] max-h-[700px]'
          }`}
          style={{ 
            animation: 'slideUp 0.4s ease-out'
          }}
        >
          {/* Close Button */}
          <button
            onClick={closePopup}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full transition-colors z-10 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <X size={isMobile ? 18 : 20} />
          </button>

          {/* Mobile Layout */}
          {isMobile ? (
            <div className="flex flex-col h-fit">
              {/* Header */}
              <div className="flex items-center gap-3 p-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                {showFeatureDetail && (
                  <button
                    onClick={handleBackToList}
                    className="p-1 rounded-full transition-colors hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
                  >
                    <ChevronLeft size={20} />
                  </button>
                )}
                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
                  <Sparkles className="text-white" size={16} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    What's New
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Version {CURRENT_VERSION} • 2025-08-21
                  </p>
                </div>
              </div>

              {!showFeatureDetail ? (
                // Features List View
                <div className="flex-1 overflow-y-auto p-4">
                  <div className="space-y-2">
                    {features.map((feature, index) => {
                      const FeatureIcon = feature.icon;
                      return (
                        <button
                          key={feature.id}
                          onClick={() => handleFeatureSelect(index)}
                          className="w-full p-4 rounded-lg text-left transition-colors duration-200 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-full bg-gray-100 dark:bg-gray-700">
                              <FeatureIcon size={18} className="text-gray-600 dark:text-gray-300" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-sm mb-1">{feature.title}</h4>
                              <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                                {feature.description.length > 100 
                                  ? feature.description.substring(0, 100) + '...' 
                                  : feature.description}
                              </p>
                            </div>
                            <ChevronRight size={16} className="text-gray-500 dark:text-gray-400" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                // Feature Detail View
                <div className="flex-1 flex flex-col p-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-full bg-gray-100 dark:bg-gray-700">
                      <IconComponent 
                        size={20} 
                        className="text-gray-600 dark:text-gray-300"
                      />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                      {currentFeature.title}
                    </h4>
                  </div>

                  <p className="text-sm mb-6 leading-relaxed text-gray-600 dark:text-gray-300">
                    {currentFeature.description}
                  </p>

                  {/* Content Area */}
                  <div className="flex-1 overflow-y-auto mb-6">
                    {currentFeature.content.type === 'video' ? (
                      <div className="w-full aspect-video rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                        <div className="w-full h-full flex items-center justify-center">
                          {/* <div className="text-center">
                            <Video size={48} className="text-gray-500 dark:text-gray-400" />
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                              Video Preview
                            </p>
                          </div> */}
                           <video autoPlay muted loop src={currentFeature.content.src}></video>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {currentFeature.content.details!.map((detail, index) => (
                          <div key={index} className="flex items-start gap-3">
                            <div className="w-2 h-2 rounded-full mt-2 bg-blue-500 dark:bg-blue-400" />
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Bottom Action Buttons */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-3">
                  <Link href='https://help.neamx.com/articles/1262867-keyword-generator'>
                  <button
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    <span className="text-sm">Learn more</span>
                    <ArrowRight size={16} />
                  </button>
                  </Link>
                  <button
                    onClick={closePopup}
                    className="flex-1 px-4 py-3 rounded-lg font-medium transition-colors bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    Got it
                  </button>
                </div>
              </div>
            </div>
          ) : (
            // Desktop Layout
            <div className="flex h-full">
              {/* Left Panel - Features List */}
              <div className="w-1/2 p-6 border-r border-gray-200 dark:border-gray-700">
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
                    <Sparkles className="text-white" size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      What's New
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Version {CURRENT_VERSION} • 2025-08-21
                    </p>
                  </div>
                </div>

                {/* Features List */}
                <div className="space-y-1 overflow-y-auto" style={{ maxHeight: 'calc(100% - 120px)' }}>
                  {features.map((feature, index) => {
                    const FeatureIcon = feature.icon;
                    return (
                      <button
                        key={feature.id}
                        onClick={() => handleFeatureSelect(index)}
                        className={`w-full p-3 rounded-lg text-left transition-colors duration-200 flex items-center justify-between group ${
                          selectedFeature === index
                            ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <FeatureIcon size={18} />
                          <span className="font-medium">{feature.title}</span>
                        </div>
                        <ChevronRight 
                          size={16} 
                          className={`transition-transform duration-200 ${
                            selectedFeature === index ? 'rotate-90' : ''
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Panel - Feature Details */}
              <div className="w-1/2 p-6 flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-full bg-gray-100 dark:bg-gray-700">
                    <IconComponent 
                      size={20} 
                      className="text-gray-600 dark:text-gray-300"
                    />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                    {currentFeature.title}
                  </h4>
                </div>

                <p className="text-sm mb-6 leading-relaxed text-gray-600 dark:text-gray-300">
                  {currentFeature.description}
                </p>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto">
                  {currentFeature.content.type === 'video' ? (
                    <div className="w-full aspect-video rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                      <div className="w-full h-full flex items-center justify-center">
                          {/* <div className="text-center">
                            <Video size={48} className="text-gray-500 dark:text-gray-400" />
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                              Video Preview
                            </p>
                          </div> */}
                          <video autoPlay muted loop src={currentFeature.content.src}></video>
                        </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {currentFeature.content.details!.map((detail, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full mt-2 bg-blue-500 dark:bg-blue-400" />
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex gap-3">
                <Link href='https://help.neamx.com/articles/1262867-keyword-generator'>
                  <button
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center gap-2"
                  >
                    Learn more
                    <ArrowRight size={16} />
                  </button>
                  </Link> 
                   <button
                    onClick={closePopup}
                    className="px-6 py-2.5 rounded-lg font-medium transition-colors bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    Got it
                  </button> 
                 
                </div>
              </div>
            </div>
          )}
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
            transform: translateY(20px) scale(0.95);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default UpdatePopup;