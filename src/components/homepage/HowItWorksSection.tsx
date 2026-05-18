'use client'

import React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const steps = [
  {
    step: '01',
    title: 'Enter Your Title',
    desc: 'Paste your video title or describe your thumbnail idea in any language.',
    video: '/demoVdo/step-1-neamx-thumbnail-generate-1.mp4',
    highlight: false,
  },
  {
    step: '02',
    title: 'AI Generates',
    desc: 'Our AI analyzes your video and generates the best thumbnail in seconds.',
    video: '/demoVdo/step-2-neamx-thumbnail-generate.mp4',
    highlight: true,
  },
  {
    step: '03',
    title: 'Download & Upload',
    desc: 'Make changes, download your thumbnail, and upload directly to YouTube.',
    video: '/demoVdo/step-3-neamx-thumbnail-generate.mp4',
    highlight: false,
  },
]

const StepCard = ({ item, i }: { item: typeof steps[0]; i: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-40px' }}
    transition={{ duration: 0.5, delay: i * 0.1 }}
    className={`relative group p-5 md:p-6 rounded-3xl md:rounded-[2.5rem] bg-[#0A0A0A] border transition-all duration-500 ${item.highlight
      ? 'border-[#FF2D87] shadow-[0_0_50px_-10px_rgba(255,45,135,0.4)] md:scale-110 z-20'
      : 'border-white/[0.05] z-10'
      }`}
  >
    <div className="relative z-10">
      {/* Video preview */}
      <div className="relative aspect-[16/10] rounded-2xl md:rounded-3xl overflow-hidden bg-zinc-900 border border-white/5 mb-5 md:mb-8">
        <video autoPlay muted loop playsInline className="w-full h-full object-cover" src={item.video} />
      </div>

      {/* Title + step number */}
      <div className="flex items-baseline justify-between mb-2 md:mb-4">
        <h3 className="text-base md:text-xl font-bold text-white tracking-tight">{item.title}</h3>
        <span className="text-xl md:text-2xl font-black text-white/10 italic">{item.step}</span>
      </div>

      {/* Description */}
      <p className="text-gray-400 text-xs md:text-sm leading-relaxed">{item.desc}</p>
    </div>
  </motion.div>
)

const HowItWorksSection: React.FC = () => {
  return (
    <section id="how-it-works" className="pb-10 md:pb-14 bg-transparent">
      <div className="container mx-auto px-4">

        {/* Heading */}
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-2 md:mb-4">How It Works</h2>
          <p className="text-gray-400 text-sm md:text-lg max-w-xl mx-auto">From idea to viral thumbnail in 60 seconds.</p>
        </div>

        {/* ── Mobile: horizontal scroll-snap carousel ── */}
        <div className="md:hidden">
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 scrollbar-hide">
            {steps.map((item, i) => (
              <div key={i} className="snap-center flex-shrink-0 w-[78vw]">
                <StepCard item={item} i={i} />
              </div>
            ))}
          </div>
        </div>

        {/* ── Desktop: 3-col grid with connecting lines ── */}
        <div className="hidden md:grid grid-cols-3 gap-8 md:gap-12 max-w-7xl mx-auto relative px-4">
          {/* Connecting lines */}
          <div className="absolute top-[45%] left-[29%] w-[8%] h-24 z-0 pointer-events-none opacity-40">
            <svg width="100%" height="100%" viewBox="0 0 100 80" preserveAspectRatio="none">
              <path d="M0 0 C 50 0, 50 80, 100 80" stroke="#FF2D87" strokeWidth="2" strokeDasharray="6 6" fill="none" />
            </svg>
          </div>
          <div className="absolute top-[45%] right-[29%] w-[8%] h-24 z-0 pointer-events-none opacity-40">
            <svg width="100%" height="100%" viewBox="0 0 100 80" preserveAspectRatio="none">
              <path d="M0 80 C 50 80, 50 0, 100 0" stroke="#FF2D87" strokeWidth="2" strokeDasharray="6 6" fill="none" />
            </svg>
          </div>
          {steps.map((item, i) => (
            <StepCard key={i} item={item} i={i} />
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-10 md:mt-18"
        >
          <p className="text-gray-400 text-sm md:text-base mb-3 md:mb-4">Ready to do this for your channel?</p>
          <Link href="/thumbnail">
            <button className="group inline-flex items-center gap-2 px-6 md:px-7 py-3 md:py-3.5 bg-[#FF2D87] hover:bg-[#FF4D9E] text-white font-bold text-sm md:text-base rounded-full transition-colors shadow-lg shadow-[#FF2D87]/20">
              Generate Your First Thumbnail
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
        </motion.div>

      </div>
    </section>
  )
}

export default HowItWorksSection
