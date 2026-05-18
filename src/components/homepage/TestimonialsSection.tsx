'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Star, Quote } from 'lucide-react'

const testimonials = [
  {
    name: 'Arjun Mehta',
    channel: '@ArjunPlays',
    subs: '142K subscribers',
    niche: 'Gaming',
    quote: "I used to spend 45 minutes in Canva per thumbnail and they still looked mid. With NeamX I just type my video title, pick a style, and it's done in under a minute. My CTR went from 3.2% to 8.7% on the last 10 uploads. Not even exaggerating.",
    avatar: '/testimonials/v2/arjun.png',
    rating: 5,
  },
  {
    name: 'Jasmine Okafor',
    channel: '@JasmineExplains',
    subs: '89K subscribers',
    niche: 'Education',
    quote: "I'm not a designer. I teach biology. Before NeamX my thumbnails were literally screenshots with Impact font on top. Now they actually look like a real channel made them. The face integration is wild — it puts my face in the thumbnail perfectly every time.",
    avatar: '/testimonials/v2/jasmine.png',
    rating: 5,
  },
  {
    name: 'Matt Brennan',
    channel: '@MattBrennanVlogs',
    subs: '310K subscribers',
    niche: 'Daily Vlogs',
    quote: "Switched from a freelance designer who charged me $30/thumbnail to NeamX. The quality is honestly comparable, sometimes better because it actually understands YouTube formatting. I save about $400/month now and upload faster.",
    avatar: '/testimonials/v2/matt.png',
    rating: 5,
  },
  {
    name: 'Mina Park',
    channel: '@MinaCooks',
    subs: '67K subscribers',
    niche: 'Cooking',
    quote: "The style upload feature changed everything for me. I uploaded three of my best-performing thumbnails and now every new one matches that exact aesthetic. My channel finally has a consistent look and viewers recognize my videos in their feed instantly.",
    avatar: '/testimonials/v2/mina.png',
    rating: 5,
  },
  {
    name: 'Carlos Gutierrez',
    channel: '@CarlosFitness',
    subs: '205K subscribers',
    niche: 'Fitness',
    quote: "Honestly thought AI thumbnails would look fake. They don't. I uploaded one selfie and it generates thumbnails with my face in different poses and expressions. Some of my best performing videos this year used NeamX thumbnails over ones I made manually.",
    avatar: '/testimonials/v2/carlos.png',
    rating: 5,
  },
  {
    name: 'Sarah Mitchell',
    channel: '@SarahTechReviews',
    subs: '178K subscribers',
    niche: 'Tech',
    quote: "What sold me was the edit feature. I generate a thumbnail, then just type 'make the text bigger' or 'change the background to blue' and it updates instantly. It's like having a designer on call 24/7 who actually listens the first time.",
    avatar: '/testimonials/v2/sarah.png',
    rating: 5,
  },
]

const TestimonialsSection: React.FC = () => {
  return (
    <section className="py-10 md:py-20 relative overflow-hidden">
      {/* Ambient background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">

        {/* Heading */}
        <div className="text-center mb-8 md:mb-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-2 md:mb-4">
              Loved by{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-500">
                550K+ Creators
              </span>
            </h2>
            <p className="text-sm md:text-lg text-gray-400 max-w-2xl mx-auto px-2 sm:px-0">
              Real creators. Real channels. Real results with NeamX thumbnails.
            </p>
          </motion.div>
        </div>

        {/* ── Mobile: horizontal scroll-snap carousel ── */}
        <div className="md:hidden">
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 scrollbar-hide">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="snap-center flex-shrink-0 w-[82vw] rounded-2xl bg-zinc-900/70 border border-white/[0.06] flex flex-col overflow-hidden"
              >
                <div className="p-5 flex flex-col flex-1">
                  {/* Top row: stars + quote icon */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex gap-0.5">
                      {Array.from({ length: t.rating }).map((_, si) => (
                        <Star key={si} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                    <Quote className="w-4 h-4 text-[#FF2D87]/30" />
                  </div>

                  {/* Quote */}
                  <p className="text-[13px] text-gray-300 leading-relaxed mb-4 flex-1">
                    &quot;{t.quote}&quot;
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-3 pt-3 border-t border-white/[0.05]">
                    <Image
                      src={t.avatar}
                      alt={t.name}
                      width={40}
                      height={40}
                      className="w-10 h-10 rounded-full object-cover flex-shrink-0 ring-2 ring-white/10"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white leading-tight truncate">{t.name}</p>
                      {/* <p className="text-[11px] text-zinc-500 truncate">{t.channel} · {t.subs}</p> */}

                    </div>
                    <span className="ml-auto text-[10px] font-medium text-zinc-500 bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded-full flex-shrink-0">
                      {t.niche}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Scroll indicators */}
          <div className="flex justify-center gap-1.5 mt-4">
            {testimonials.map((_, i) => (
              <div key={i} className={`h-1 rounded-full ${i === 0 ? 'w-5 bg-[#FF2D87]/50' : 'w-1.5 bg-white/15'}`} />
            ))}
          </div>
        </div>

        {/* ── Desktop: 3-column masonry-style grid ── */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="group rounded-2xl bg-zinc-900/60 border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 flex flex-col overflow-hidden"
            >
              <div className="p-6 flex flex-col flex-1">
                {/* Top row: stars + quote icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-1">
                    {Array.from({ length: t.rating }).map((_, si) => (
                      <Star key={si} className="w-4 h-4 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#FF2D87]/20 group-hover:text-[#FF2D87]/40 transition-colors" />
                </div>

                {/* Quote */}
                <p className="text-sm text-gray-300 leading-relaxed mb-5 flex-1">
                  &quot;{t.quote}&quot;
                </p>

                {/* Author */}
                <div className="flex items-center gap-3 pt-4 border-t border-white/[0.05]">
                  <Image
                    src={t.avatar}
                    alt={t.name}
                    width={44}
                    height={44}
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-white/10"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white leading-tight">{t.name}</p>
                    {/* <p className="text-xs text-zinc-500">{t.channel} · {t.subs}</p> */}
                  </div>
                  {/* Niche pill */}
                  <span className="ml-auto text-[10px] font-medium text-zinc-500 bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded-full flex-shrink-0">
                    {t.niche}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-10 md:mt-14"
        >
          <p className="text-gray-400 text-sm md:text-base mb-3 md:mb-4">Join 550,000+ creators already using NeamX</p>
          <Link href="/thumbnail">
            <button className="group inline-flex items-center gap-2 px-6 md:px-7 py-3 md:py-3.5 bg-[#FF2D87] hover:bg-[#FF4D9E] text-white font-bold text-sm md:text-base rounded-full transition-colors shadow-lg shadow-[#FF2D87]/20">
              Generate Your Thumbnail
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
        </motion.div>

      </div>
    </section>
  )
}

export default TestimonialsSection
