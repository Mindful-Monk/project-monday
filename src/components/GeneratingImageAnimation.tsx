"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ImagePopupGeneratedImage from "./ImagePopupGeneratedImage";
import { ArrowDownToLine } from "lucide-react";

export default function GeneratingImageAnimation({ loading, imageSrc, aspectRatio, progress }: any) {
  // const [loading, setLoading] = useState(true);
  // const [progress, setProgress] = useState(0);
  // const [imageSrc, setImageSrc] = useState("");

  // // Simulate loading progress
  // useEffect(() => {
  //   if (loading && progress < 100) {
  //     const interval = setInterval(() => {
  //       setProgress((prev) => Math.min(prev + Math.random() * 10, 100));
  //     }, 1000);
  //     return () => clearInterval(interval);
  //   } else if (progress >= 100) {
  //     // Simulate image generation
  //     setTimeout(() => {
  //       // setImageSrc(imageSrc); // Replace with your actual image path
  //       // setLoading(false);
  //       // !loading
  //       setProgress(0)
  //     }, 8000);
  //   }
  // }, [progress, loading]);


  return (
    <div className={`${aspectRatio == '1:1' ? 'aspect-square w-auto h-[40vh]' : aspectRatio == '9:16' ? 'aspect-[9/16] h-[70vh]' : 'aspect-[16/9] w-full'} relative rounded-2xl shadow-xl`}>
      <AnimatePresence>
        {loading && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center "
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 blur-sm rounded-2xl"
              animate={{
                background: [
                  //   "linear-gradient(135deg, #1e3a8a, #9333ea)",
                  //   "linear-gradient(135deg, #9333ea, #f59e0b)",
                  //   "linear-gradient(135deg, #f59e0b, #10b981)",
                  //   "linear-gradient(135deg, #10b981, #1e3a8a)", 
                  "linear-gradient(135deg, #0F2027, #2C5364)",
                  "linear-gradient(135deg, #2980B9, #FFFFFF)",
                  "linear-gradient(135deg, #12c2e9, #f64f59)",
                  "linear-gradient(135deg, #C33764, #1D2671)",
                  "linear-gradient(135deg, #1e3a8a, #9333ea)",
                  "linear-gradient(135deg, #9333ea, #f59e0b)",
                  "linear-gradient(135deg, #f59e0b, #10b981)",
                  "linear-gradient(135deg, #10b981, #1e3a8a)",
                  "linear-gradient(135deg, #0F2027, #2C5364)",
                  "linear-gradient(135deg, #2980B9, #FFFFFF)",
                  "linear-gradient(135deg, #12c2e9, #f64f59)",
                  "linear-gradient(135deg, #C33764, #1D2671)",
                  "linear-gradient(135deg, #1e3a8a, #9333ea)",
                  "linear-gradient(135deg, #9333ea, #f59e0b)",
                  "linear-gradient(135deg, #f59e0b, #10b981)",
                  "linear-gradient(135deg, #10b981, #1e3a8a)",
                ],
              }}
              transition={{
                duration: 27,
                repeat: Infinity,
                ease: "linear",
              }}
            />
            <div className="relative z-10 text-white text-xl font-semibold">
              Generating... {Math.floor(progress)}%
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* {!loading && imageSrc && (<>

        <ImagePopupGeneratedImage
          thumbnailSrc={imageSrc}
          fullImageSrc={imageSrc}
          prompt="Paws of Destruction: ROTISSERIE CHICKEN EDITION - The Ultimate Budget Heist Guide"
          createdDate="May 2, 2025"
          downloadLink="/media/1.png"
        />
        <div className='flex py-1 px-4 text-sm justify-between w-full'>
          <span className='p-1 px-3 rounded-xl hover:bg-gray-600 hover:cursor-pointer text-white'>Down</span>
          <div className='flex gap-6'>
            <span className='p-1 rounded-xl hover:bg-gray-600 hover:cursor-pointer text-white'>
              <ArrowDownToLine width={20} height={20} />
            </span>
          </div>
        </div>

      </>


      )} */}

      {/* <span className='flex' >
                                    <span><ChartNoAxesColumnIncreasing height={20}/></span>
                                    <span>20K</span>
                                    </span> */}
    </div>
  );
}
