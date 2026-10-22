'use client'
import ExploreImages from '@/components/ExploreImages'
import Header from '@/components/Header'
import React from 'react'
import { motion } from 'framer-motion'

const Page = () => {
  return (
    <div className='w-full relative min-h-screen bg-[#08080A] text-sm overflow-x-hidden'>
      <Header />

      {/* ── Background Elements ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {/* Glow Blob: Top Center (Brand Pink/Indigo) */}
        <div
          className="absolute left-1/2 -translate-x-1/2 -top-[10%] w-[600px] h-[350px] rounded-full"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(255,45,135,0.08) 0%, rgba(139,92,246,0.05) 45%, transparent 75%)',
          }}
        />
        {/* Noise Texture Overlay */}
        <div className="absolute inset-0 opacity-[0.025] bg-[url('/noise.png')] bg-repeat" />
      </div>

      {/* ── Hero Section ── */}
      <div className='pt-32 pb-8 mt-15 px-4 text-center relative z-10 max-w-4xl mx-auto'>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >

          {/* Title */}
          <h1
            className='font-extrabold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-[#FF8FBE] leading-tight px-2'
            style={{
              fontSize: 'clamp(2.25rem, 5vw, 4rem)',
              lineHeight: 1.15,
            }}
          >
            Community Creations
          </h1>

        </motion.div>
      </div>

      {/* ── Gallery ── */}
      <div className='w-full relative z-10'>
        <ExploreImages />
      </div>
    </div>
  )
}

export default Page