'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export default function WaterSplashReveal({ src }: { src: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (src) setShow(true);
  }, [src]);

  const splashColors = [
    'from-blue-400 via-blue-200 to-blue-400',
    'from-purple-400 via-purple-200 to-purple-400',
    'from-cyan-400 via-cyan-200 to-cyan-400',
    'from-pink-400 via-pink-200 to-pink-400',
    'from-yellow-400 via-yellow-200 to-yellow-400',
    'from-teal-400 via-teal-200 to-teal-400',
  ];

  return (
    <div className="relative w-full max-w-md mx-auto mt-10">
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-xl shadow-xl"
        >
          {/* Base Image */}
          <motion.img
            src={src}
            alt="Generated Image"
            className="w-full h-auto object-cover"
            initial={{ scale: 1.05, filter: 'blur(8px)' }}
            animate={{ scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.2, delay: 0.5 }}
          />

          {/* Splash Waves */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {Array.from({ length: 6 }).map((_, index) => (
              <motion.div
                key={index}
                className={`absolute rounded-full bg-gradient-to-r ${splashColors[index % splashColors.length]} opacity-30 blur-md`}
                initial={{
                  width: 20,
                  height: 20,
                  opacity: 0.9,
                }}
                animate={{
                  width: '300%',
                  height: '300%',
                  opacity: 0,
                }}
                transition={{
                  duration: 1.6,
                  delay: 0.15 * index,
                  ease: 'easeOut',
                }}
              />
            ))}
          </div>

          {/* Particle Burst */}
          {Array.from({ length: 20 }).map((_, index) => {
            const angle = (Math.random() * 2 * Math.PI);
            const distance = 60 + Math.random() * 80;
            const x = Math.cos(angle) * distance;
            const y = Math.sin(angle) * distance;

            return (
              <motion.div
                key={`particle-${index}`}
                className={`absolute w-2 h-2 rounded-full ${
                  index % 2 === 0 ? 'bg-pink-400' : 'bg-cyan-400'
                }`}
                style={{ top: '50%', left: '50%' }}
                initial={{
                  x: 0,
                  y: 0,
                  scale: 0.2,
                  opacity: 1,
                }}
                animate={{
                  x,
                  y,
                  scale: 1 + Math.random(),
                  opacity: 0,
                }}
                transition={{
                  duration: 1 + Math.random() * 0.5,
                  delay: 0.2 + Math.random() * 0.2,
                  ease: 'easeOut',
                }}
              />
            );
          })}

          {/* Glint Overlay */}
          <motion.div
            className="absolute inset-0 bg-white/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.2, 0] }}
            transition={{ duration: 1.2, delay: 0.6 }}
          />
        </motion.div>
      )}
    </div>
  );
}
