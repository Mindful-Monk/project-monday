'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X, Sparkles, ArrowRight, ChevronRight, Zap,
  MessageCircle, Wrench, ChevronLeft, ExternalLink,
  Play,
  ImageIcon
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

const UpdatePopup = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [showFeatureDetail, setShowFeatureDetail] = useState(false); // Mobile navigation state
  const popupRef = useRef<HTMLDivElement>(null);

  const CURRENT_VERSION = '3.0.1';
  const STORAGE_KEY = 'neamx_update_v3.0.1'; // Unique key per version

  const features = [
    {
      id: 'new-v3-update',
      title: 'NeamX V3', // Stronger title
      icon: Zap,
      // Focus on the result: Photorealism and accuracy
      description: 'Our most advanced model yet. V3 delivers superior photorealism, enhanced composition, and deeper understanding of complex prompts.',
      tag: 'New', // "Major Update" creates more hype than just "New"
      content: {
        type: 'video',
        src: '/demoVdo/v3demo.mp4',
        thumbnail: '/demoVdo/v3demo.mp4.webp',
        features: [
          'Supports up to 7 Reference Images', // Fixed "upto"
          'Enhanced Typography & Text Rendering', // "Better Text Designs" sounded a bit weak
          'Real-time World Knowledge', // "Current World Data" is okay, this is punchier
          'High-Fidelity Facial Reconstruction' // "More Accurate Faces" -> Professional term
        ]
      }
    },
    {
      id: 'multiple-face-images',
      title: 'Multi-Image Support', // More professional than "Multiple Face..."
      icon: ImageIcon,
      // Focus on the capability: Composing complex scenes
      description: 'Create complex scenes with ease. Seamlessly integrate multiple distinct faces, logos, and reference assets into a single cohesive image.',
      tag: 'New',
      content: {
        type: 'list',
        details: [
          'Upload up to 7 Reference Assets', // Assets covers logos/objects too
          'Combine multiple distinct faces and objects',
          'Context-aware subject mapping', // Replaces "Accurately puts different faces..."
        ]
      }
    },
    {
      id: 'subscription-launch',
      title: 'New Membership Plans', // More inviting than "Subscription Model"
      icon: Sparkles, // Or 'Crown' / 'CreditCard'
      // Focus on value: "Uninterrupted workflow" and "Scaling"
      description: 'Scale your content production with our new flexible membership tiers. Enjoy monthly credit refills and priority access.',
      tag: 'New',
      content: {
        type: 'list',
        details: [
          'Three tailored tiers: Basic, Plus, and Pro',
          'Exclusive credit top-ups for active subscribers', // Professional way to say "subscription required"
          'View new pricing options in the pricing page.'
        ]
      }
    },
    {
      id: 'performance',
      title: 'UI & Performance Overhaul',
      icon: Wrench,
      description: 'A faster, smoother experience. We’ve refined the dashboard workflow and optimized generation speeds.',
      tag: 'Improved',
      content: {
        type: 'list',
        details: [
          'New Timeline-based editing workflow', // "Thread like" can be confusing; Timeline is precise
          'Immersive Generation Animations',
          'Optimized Mobile Responsiveness',
          'Critical Bug Fixes & Stability Improvements'
        ]
      }
    },

  ];

  // --- Logic Hooks ---
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Check storage for popup display
    const hasSeenUpdate = localStorage.getItem(STORAGE_KEY);
    if (!hasSeenUpdate) {
      const timer = setTimeout(() => setIsVisible(true), 1500); // Delay for better UX
      return () => clearTimeout(timer);
    }

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const closePopup = () => {
    setIsVisible(false);
    localStorage.setItem(STORAGE_KEY, 'true');
  };

  const handleMobileNav = (index: number) => {
    setSelectedFeature(index);
    setShowFeatureDetail(true);
  }

  if (!isVisible) return null;

  const currentFeature = features[selectedFeature];
  const Icon = currentFeature.icon;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">

        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closePopup}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div
          ref={popupRef}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className={`
                relative w-full bg-[#0F0F0F] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row
                ${isMobile ? 'h-[85vh]' : 'max-w-5xl h-[600px]'}
            `}
        >
          {/* Background Glows */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-900/10 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={closePopup}
            className="absolute top-4 right-4 z-50 p-2 text-zinc-400 hover:text-white bg-black/20 hover:bg-white/10 rounded-full transition-colors backdrop-blur-md"
          >
            <X size={20} />
          </button>

          {/* --- LEFT SIDEBAR (Navigation) --- */}
          <div className={`
                flex-shrink-0 w-full md:w-80 border-r border-white/5 bg-zinc-900/30 p-6 flex flex-col
                ${isMobile && showFeatureDetail ? 'hidden' : 'flex'}
            `}>
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-bold uppercase tracking-wider mb-3">
                <Sparkles size={12} /> New Update
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">What's New</h2>
              <p className="text-sm text-zinc-500 mt-1">Version {CURRENT_VERSION}</p>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto">
              {features.map((feature, idx) => {
                const ItemIcon = feature.icon;
                const isSelected = selectedFeature === idx;
                return (
                  <button
                    key={feature.id}
                    onClick={() => isMobile ? handleMobileNav(idx) : setSelectedFeature(idx)}
                    className={`
                                    w-full text-left p-3 rounded-xl transition-all duration-200 border group
                                    ${isSelected
                        ? 'bg-zinc-800 border-purple-500/30 shadow-lg'
                        : 'border-transparent hover:bg-zinc-800/50 hover:border-white/5'
                      }
                                `}
                  >
                    <div className="flex items-center gap-3 mb-1">
                      <ItemIcon size={18} className={isSelected ? 'text-purple-400' : 'text-zinc-500 group-hover:text-zinc-300'} />
                      <span className={`text-sm font-semibold ${isSelected ? 'text-white' : 'text-zinc-400 group-hover:text-white'}`}>
                        {feature.title}
                      </span>
                      {feature.tag && (
                        <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white border border-white/5">
                          {feature.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 line-clamp-1 pl-8">
                      {feature.description}
                    </p>
                  </button>
                )
              })}
            </div>

            {/* Mobile: Dismiss Button */}
            {isMobile && (
              <button
                onClick={closePopup}
                className="mt-4 w-full py-3 bg-white text-black font-bold rounded-xl"
              >
                Close
              </button>
            )}
          </div>

          {/* --- RIGHT CONTENT (Detail View) --- */}
          <div className={`
                flex-1 relative bg-black/20 p-6 md:p-10 flex flex-col
                ${isMobile && !showFeatureDetail ? 'hidden' : 'flex'}
            `}>
            {/* Mobile Back Button */}
            {isMobile && (
              <button
                onClick={() => setShowFeatureDetail(false)}
                className="flex items-center gap-1 text-zinc-400 mb-6 hover:text-white"
              >
                <ChevronLeft size={18} /> Back
              </button>
            )}

            {/* Header */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-zinc-800 rounded-lg text-purple-400">
                  <Icon size={24} />
                </div>
                <h2 className="text-3xl font-bold text-white">{currentFeature.title}</h2>
              </div>
              <p className="text-zinc-400 text-lg leading-relaxed max-w-2xl">
                {currentFeature.description}
              </p>
            </div>

            {/* Visual Content Area */}
            <div className="flex-1 min-h-0 bg-zinc-900/50 border border-white/5 rounded-2xl overflow-hidden relative group">

              {currentFeature.content.type === 'video' ? (
                <div className="relative w-full h-full">
                  <video
                    src={currentFeature.content.src}
                    poster={currentFeature.content.thumbnail}
                    autoPlay muted loop playsInline
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                  />
                  {/* Gradient Overlay for Text Visibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />

                  {/* Feature Pills Overlay */}
                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="flex flex-wrap gap-2">
                      {currentFeature.content.features?.map((feat, i) => (
                        <div key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg text-xs font-medium text-zinc-200">
                          <Sparkles size={10} className="text-purple-400" /> {feat}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 h-full flex flex-col justify-center">
                  <h4 className="text-lg font-semibold text-white mb-6">Update Highlights</h4>
                  <div className="grid gap-4">
                    {currentFeature.content.details?.map((detail, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5"
                      >
                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
                        <span className="text-zinc-300 text-sm">{detail}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="mt-6 flex items-center justify-end gap-3">
              {/* <Link href="https://help.neamx.com" target="_blank" className="text-zinc-500 hover:text-white text-sm font-medium transition-colors flex items-center gap-1 mr-auto">
                View Changelog <ExternalLink size={12} />
              </Link> */}

              {!isMobile && (
                <button
                  onClick={closePopup}
                  className="px-6 py-2.5 bg-white text-black hover:bg-zinc-200 rounded-xl text-sm font-bold transition-colors"
                >
                  Got it
                </button>
              )}
            </div>

          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default UpdatePopup;