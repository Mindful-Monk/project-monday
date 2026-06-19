'use client'

import React from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight, Play } from 'lucide-react'
import Link from 'next/link'

const BenefitsSection: React.FC = () => {
  return (
    <section id="features" className="py-10 md:py-16 bg-[#0A0A0A]">
      <div className="container mx-auto px-4">

        {/* Header */}
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-3xl sm:text-3xl md:text-5xl font-bold tracking-tight mb-2 md:mb-4">
            Everything you need.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF2D87] to-[#FF4D9E]">Nothing you don&apos;t.</span>
          </h2>
          <p className="text-gray-400 text-sm md:text-lg max-w-xl mx-auto">
            Built for creators who care about clicks, not design software.
          </p>
        </div>

        {/* ── Full-width feature cards ── */}
        <div className="flex flex-col gap-4 md:gap-8 max-w-5xl mx-auto">

          {/* Card 1: Use Your Face */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5 }}
            className="group rounded-3xl bg-[#141414] border border-white/[0.06] overflow-hidden shadow-2xl shadow-black/50"
          >
            {/* Mobile: stacked — text top, image bottom */}
            <div className="md:hidden w-full overflow-hidden">
              {/* Text section — normal flow, no position conflict */}
              <div className="p-5 pb-3">
                <h3 className="text-xl font-bold text-white tracking-tight mb-1.5">
                  Your Face. Every Thumbnail.
                </h3>
                <p className="text-[#A1A1AA] text-sm leading-relaxed">
                  Upload one photo. Your face appears naturally in every thumbnail — perfect lighting, perfect expression, every time.
                </p>
              </div>

              {/* Image section — relative container, fills below text */}
              <div className="relative w-full h-52">
                <Image
                  src="/showcaseImg/use-your-face-in-neamx-1.webp"
                  fill
                  className="object-cover object-top"
                  alt="NeamX AI face integration — add your face to YouTube thumbnails automatically"
                  sizes="100vw"
                />
              </div>
            </div>

            {/* Desktop: full-bleed background with text overlay */}
            <div className="hidden md:block relative min-h-[450px]">
              <div className="absolute inset-0 z-0">
                <Image
                  src="/showcaseImg/use-your-face-in-neamx-1.webp"
                  fill
                  className="object-cover object-center"
                  alt="NeamX AI thumbnail maker — automatic face placement in YouTube thumbnails"
                  sizes="100vw"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#FF2D87]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10 p-10 lg:p-12">
                <h3 className="text-2xl lg:text-3xl font-bold text-white tracking-tight drop-shadow-md mb-2">Your Face. Every Thumbnail.</h3>
                <p className="text-[#A1A1AA] text-sm lg:text-base leading-relaxed drop-shadow-md max-w-sm">
                  Upload one photo. Your face appears naturally in every thumbnail — perfect lighting, perfect expression, every time.</p>
              </div>
            </div>
          </motion.div>

          {/* Card 2: Upload Your Style */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5 }}
            className="group rounded-3xl bg-[#141414] border border-white/[0.06] overflow-hidden shadow-2xl shadow-black/50"
          >
            {/* Mobile: stacked */}
            <div className="md:hidden w-full overflow-hidden">
              <div className="p-5">
                <h3 className="text-xl font-bold text-white tracking-tight mb-1.5">Your Channel. Your Look.</h3>
                <p className="text-[#A1A1AA] text-sm leading-relaxed">
                  Upload your best thumbnails. NeamX learns your visual style and applies it automatically to every generation.</p>
              </div>
              <div className="relative w-full h-52">
                <Image
                  src="/showcaseImg/use-your-style-in-neamx.webp"
                  fill
                  className="object-cover object-center"
                  alt="NeamX style matching — AI learns your YouTube channel thumbnail aesthetic"
                  sizes="100vw"
                />
              </div>
            </div>

            {/* Desktop: full-bleed background */}
            <div className="hidden md:block relative min-h-[450px]">
              <div className="absolute inset-0 z-0">
                <Image
                  src="/showcaseImg/use-your-style-in-neamx.webp"
                  fill
                  className="object-cover object-center"
                  alt="NeamX AI thumbnail generator — consistent channel branding from uploaded style"
                  sizes="100vw"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#FF2D87]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10 p-10 lg:p-12">
                <h3 className="text-2xl lg:text-3xl font-bold text-white tracking-tight drop-shadow-md mb-2">Your Channel. Your Look.</h3>
                <p className="text-[#A1A1AA] text-sm lg:text-base leading-relaxed drop-shadow-md max-w-sm">
                  Upload your best thumbnails. NeamX learns your visual style and applies it automatically to every generation.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ── 2-column feature cards ── */}
        <div className="flex flex-col gap-4 md:gap-8 max-w-5xl mx-auto mt-4 md:mt-8">

          {/* Row 1 */}
          {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8"> */}

          {/* From Video Title */}
          {/* <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5 }}
              className="group rounded-3xl bg-[#141414] border border-white/[0.06] overflow-hidden flex flex-col shadow-2xl shadow-black/50"
            >
              <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#FF2D87]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-20 relative" />
              <div className="p-5 md:p-8 lg:p-10 z-10 flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-white tracking-tight">From Video Title.</h3>
                </div>
                <p className="text-[#A1A1AA] text-sm leading-relaxed">
                  Instantly turn your video title into a thumbnail. Type your concept &amp; watch it come to life in seconds.
                </p>
              </div>
              <div className="relative w-full h-82 lg:h-100">
                <Image
                  src="/showcaseImg/turn-your-video-title-into-thumbnail-1.webp"
                  fill
                  className="object-cover object-top"
                  alt="Create From a Simple Prompt"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </motion.div> */}

          {/* Edit Any Thumbnail */}
          {/* <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="group rounded-3xl bg-[#141414] border border-white/[0.06] overflow-hidden flex flex-col shadow-2xl shadow-black/50"
            >
              <div className="p-5 md:p-8 lg:p-10 z-10 flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-white tracking-tight">Edit Any Thumbnail.</h3>
                  <button className="w-5 h-5 flex-shrink-0 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                    <Play className="w-2 h-2 text-white fill-white ml-0.5" />
                  </button>
                </div>
                <p className="text-[#A1A1AA] text-sm leading-relaxed">
                  Paste any thumbnail link. NeamX recreates the format with your edits so you can leverage what already works.
                </p>
              </div>
              <div className="relative w-full aspect-[16/10]">
                <Image
                  src="/showcaseImg/use-your-style-in-neamx.webp"
                  fill
                  className="object-cover object-top"
                  alt="Recreate Any Thumbnail"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </motion.div>
          </div> */}

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">

            {/* From Video Title */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5 }}
              className="group rounded-3xl bg-[#141414] border border-white/[0.06] overflow-hidden flex flex-col shadow-2xl shadow-black/50"
            >
              <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#FF2D87]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-20 relative" />
              <div className="p-5 md:p-8 lg:p-10 z-10 flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-white tracking-tight">From Video Title.</h3>
                </div>
                <p className="text-[#A1A1AA] text-sm leading-relaxed">
                  Type your title. NeamX reads the topic, the mood, and the niche — then builds the perfect thumbnail around it.                </p>
              </div>
              <div className="relative w-full h-82 lg:h-100">
                <Image
                  src="/showcaseImg/turn-your-video-title-into-thumbnail-1.webp"
                  fill
                  className="object-cover object-top"
                  alt="NeamX AI generates YouTube thumbnails from your video title in 60 seconds"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </motion.div>

            {/* Social Proof Stats Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="group rounded-3xl bg-[#141414] border border-white/[0.06] overflow-hidden flex flex-col justify-between relative shadow-2xl shadow-black/50 p-6 md:p-8 lg:p-10"
            >
              {/* Ambient glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#FF2D87]/8 via-transparent to-transparent z-0 pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#FF2D87]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10" />

              {/* Label */}
              <div className="relative z-10 mb-5 md:mb-6">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FF2D87]/10 border border-[#FF2D87]/20 text-[10px] font-bold text-[#FF4D9E] tracking-widest">
                  Proven by numbers
                </span>
              </div>

              {/* Stats */}
              <div className="relative z-10 flex flex-col gap-0 flex-1">
                {/* Stat 1 */}
                <div className="py-4 md:py-5 border-b border-white/[0.06]">
                  <p className="text-3xl md:text-4xl font-black text-white tracking-tight tabular-nums leading-none mb-1">
                    40<span className="text-[#FF2D87]">K</span>
                  </p>
                  <p className="text-sm font-semibold text-white/80">Thumbnails Generated</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">since June 2025</p>
                </div>

                {/* Stat 2 */}
                <div className="py-4 md:py-5 border-b border-white/[0.06]">
                  <p className="text-3xl md:text-4xl font-black text-white tracking-tight tabular-nums leading-none mb-1">
                    20<span className="text-[#FF2D87]">+</span>
                  </p>
                  <p className="text-sm font-semibold text-white/80">Countries</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">and growing every week</p>
                </div>

                {/* Stat 3 */}
                <div className="pt-4 md:pt-5">
                  <p className="text-3xl md:text-4xl font-black text-white tracking-tight tabular-nums leading-none mb-1">
                    5.2<span className="text-[#FF2D87]">×</span>
                  </p>
                  <p className="text-sm font-semibold text-white/80">Average CTR Improvement</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">vs. their previous thumbnails</p>
                </div>
              </div>

              {/* CTA */}
              <div className="relative z-10 mt-6 md:mt-8">
                <Link href="/thumbnail">
                  <button className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FF2D87] hover:bg-[#FF4D9E] text-white font-bold text-sm rounded-2xl transition-colors shadow-[0_0_20px_rgba(255,45,135,0.25)]">
                    Start Getting More Clicks →
                  </button>
                </Link>
              </div>
            </motion.div>
          </div>

        </div>

        {/* SEO keyword paragraph */}
        <div className="max-w-3xl mx-auto mt-12 md:mt-16 text-center px-4">
          <p className="text-xs md:text-sm text-gray-600 leading-relaxed">
            NeamX is a free AI thumbnail maker built specifically for YouTube creators.
            Unlike general design tools, NeamX generates complete, click-optimized thumbnails
            from just your video title — in under 60 seconds. Whether you create Gaming, Vlog,
            Finance, Fitness, or Tech content, NeamX&apos;s AI is trained on viral thumbnails from
            the top channels in your niche. Used by over 550,000 creators across 20+ countries
            to improve CTR and grow their channels faster.
          </p>
        </div>

      </div>
    </section>
  )
}

export default BenefitsSection
