"use client";

import React from 'react';
import { Download, Sparkle, Sparkles, WandSparkles, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import handleDownload from '@/lib/handleDownload';
import { redirect } from 'next/navigation';

interface GeneratedImgBtnsProps {
  generatedOriginalImage: string;
  onEdit?: () => void;
  onEnhance?: () => void;
  isEnhancing?: boolean;
}

const GeneratedImgBtns = ({
  generatedOriginalImage,
  onEnhance,
  isEnhancing = false
}: GeneratedImgBtnsProps) => {

  const handleEnhanceBtn = async () => {
    if (onEnhance) {
      onEnhance();
    } else {
      redirect(`/dashboard/thumbnail-enhance?img=${generatedOriginalImage}`);
    }
  };

  return (
    <div className='flex justify-between items-center w-full'>
      <div />

      <div className='flex gap-3 items-center'>

        {/* --- 1. ALWAYS EXPANDED UPSCALE BUTTON --- */}
        <EnhanceButton
          onClick={handleEnhanceBtn}
          isLoading={isEnhancing}
          cost={2}
        />

        {/* --- 2. DOWNLOAD BUTTON --- */}
        <div className='relative group'>
          <button
            onClick={() => handleDownload(generatedOriginalImage)}
            className='
                flex items-center justify-center w-10 h-10
                bg-zinc-900/80 backdrop-blur-md 
                border border-white/10 rounded-xl
                text-gray-400 hover:text-white hover:bg-zinc-800 hover:border-purple-500/60
                transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg
              '
            aria-label="Download"
          >
            <Download className="w-4 h-4" />
          </button>

          <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-black border border-white/10 rounded text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            Download
          </div>
        </div>

      </div>
    </div>
  );
};

export default GeneratedImgBtns;


// --- SUB-COMPONENT: NEAMX STYLE BUTTON ---

interface EnhanceButtonProps {
  onClick: () => void;
  isLoading: boolean;
  cost: number;
}

const EnhanceButton = ({ onClick, isLoading, cost }: EnhanceButtonProps) => {
  return (
    <motion.button
      onClick={onClick}
      disabled={isLoading}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative flex items-center text-gray-400 hover:text-white  gap-3 px-4 h-10 rounded-xl overflow-hidden font-medium text-xs
        border transition-all duration-300 shadow-lg
        ${isLoading
          ? 'bg-zinc-900 border-purple-500/50 cursor-wait w-[140px] justify-center'
          : 'bg-zinc-900/80 hover:bg-zinc-800 border-white/10 hover:border-purple-500/60  w-auto'
        }
      `}
    >
      {/* Liquid Loading Background */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-600/20 to-transparent z-0"
          />
        )}
      </AnimatePresence>

      {/* Button Content */}
      <div className="relative z-10 flex items-center justify-center gap-2 w-full">
        {isLoading ? (
          <>
            <WandSparkles className="w-4 h-4 text-purple-400 animate-pulse" />
            <span className="text-purple-200 text-xs tracking-wide">Enhancing...</span>
          </>
        ) : (
          <>
            <WandSparkles className="w-4 h-4 " />
            <span className="">Enhance</span>

            {/* Credit Cost Pill */}
            <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold border border-gray-500/20 ml-1">
              <Sparkle className="w-3 h-3 fill-current" />
              {cost}
            </div>
          </>
        )}
      </div>
    </motion.button>
  );
};