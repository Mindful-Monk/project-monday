'use client'
import ExploreImages from '@/components/ExploreImages'
import Header from '@/components/Header'
import React from 'react'

const page = () => {
  return (
    <div className='w-full relative min-h-screen bg-black'>
      <Header />

      {/* ── Hero Section ── */}
      <div className='pt-32 pb-6 mt-10 px-4 text-center relative overflow-hidden'>
        {/* Ambient glow blobs */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 flex items-center justify-center'
        >
          <div
            style={{
              width: '600px',
              height: '300px',
              background:
                'radial-gradient(ellipse at center, rgba(139,92,246,0.18) 0%, transparent 70%)',
              filter: 'blur(40px)',
              transform: 'translateY(-40px)',
            }}
          />
        </div>


        <h1
          className='font-extrabold tracking-tight mb-3'
          style={{
            fontSize: 'clamp(2rem, 6vw, 4rem)',
            lineHeight: 1.1,
            background:
              'linear-gradient(135deg, #ffffff 30%, #a78bfa 70%, #7c3aed 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Community Thumbnails
        </h1>

        <p
          className='text-zinc-400 mx-auto'
          style={{
            fontSize: 'clamp(0.95rem, 2.5vw, 1.15rem)',
            maxWidth: '480px',
          }}
        >
          Discover what free users are creating with NeamX.
        </p>
      </div>

      {/* ── Gallery ── */}
      <div className='w-full'>
        <ExploreImages />
      </div>
    </div>
  )
}

export default page