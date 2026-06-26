'use client'
import MyMedia from '@/components/MyMedia'
import Sidebar from '@/components/Sidebar'
import React from 'react'
import HeaderDashboard from '@/components/HeaderDashboard'
import { motion } from 'framer-motion'

const page = () => {
  return (
    <div className='relative flex min-h-screen bg-[#08080A] overflow-x-hidden text-sm w-screen'>
      {/* ── Dynamic Glowing Background ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {/* Subtle Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-50" />

        {/* Glow Blob 1: Top-Right (Pink/Magenta) */}
        <motion.div
          animate={{
            x: [0, -30, 0],
            y: [0, 40, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[15%] -right-[10%] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-[#FF2D87] to-[#FF8FBE] opacity-[0.08] blur-[80px] will-change-transform transform-gpu"
        />

        {/* Glow Blob 2: Mid-Left (Purple/Indigo) */}
        <motion.div
          animate={{
            x: [0, 40, 0],
            y: [0, -30, 0],
            scale: [1, 1.15, 1]
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-[20%] -left-[10%] w-[550px] h-[550px] rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#6366F1] opacity-[0.06] blur-[80px] will-change-transform transform-gpu"
        />

        {/* Glow Blob 3: Bottom-Center (Magenta/Violet) */}
        <motion.div
          animate={{
            x: [0, -20, 20, 0],
            y: [0, -20, 0],
            scale: [1, 1.05, 1]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 5 }}
          className="absolute -bottom-[10%] left-[20%] w-[800px] h-[600px] rounded-full bg-gradient-to-r from-[#FF2D87] via-[#8B5CF6] to-transparent opacity-[0.07] blur-[90px] will-change-transform transform-gpu"
        />

        {/* Noise Texture Overlay */}
        <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'0.5\'/%3E%3C/svg%3E")' }} />
      </div>

      <Sidebar>
        <div className='flex-1 flex flex-col min-w-0 relative mb-20 min-h-screen'>
          {/* Header */}
          <HeaderDashboard />

          <div className='md:mx-6 mx-3 mt-10 relative'>
            <MyMedia />
          </div>
        </div>
      </Sidebar>
    </div>
  )
}

export default page