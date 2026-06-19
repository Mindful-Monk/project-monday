'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowDown } from 'lucide-react'

interface BeforeAfterCard {
  creator: string
  beforeImg: string
  afterImg: string
  viewLift: string
  title: string
}

const cards: BeforeAfterCard[] = [
  {
    creator: 'Gaming',
    beforeImg: '/showcaseImg/before-after-1.webp',
    afterImg: '/showcaseImg/before-after-2.webp',
    viewLift: '+9.2%',
    title: 'I Played Mincraft TNT Only',
  },
  {
    creator: 'Documentary',
    beforeImg: '/showcaseImg/before-after-3.webp',
    afterImg: '/showcaseImg/before-after-4.webp',
    viewLift: '+10.4%',
    title: 'The Secret Man Who Bankrupts Billionaires',
  },
  {
    creator: 'Tech',
    beforeImg: '/showcaseImg/before-after-5.webp',
    afterImg: '/showcaseImg/before-after-6.webp',
    viewLift: '+13.7%',
    title: 'The Dumb Design of Modern Cars',
  },

]

const Card = ({ card, i }: { card: BeforeAfterCard; i: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-40px' }}
    transition={{ duration: 0.5, delay: i * 0.1 }}
    className="group rounded-2xl bg-[#141414] border border-white/[0.06] overflow-hidden hover:border-white/10 transition-colors"
  >
    {/* Before */}
    <div className="relative">
      <div className="relative aspect-video w-full">
        <Image
          src={card.beforeImg}
          fill
          className="object-cover opacity-60 grayscale-[50%]"
          alt={`Before NeamX AI thumbnail — low CTR thumbnail for ${card.title}`}
          sizes="(max-width: 640px) 82vw, 33vw"
        />
      </div>
      <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-red-500/80 text-[10px] font-bold text-white uppercase tracking-widest">
        Before
      </div>
    </div>

    {/* Arrow divider */}
    <div className="flex items-center justify-center gap-3 px-4 py-2 bg-[#141414]">
      <div className="flex-1 h-px bg-white/[0.06]" />
      <div className="w-6 h-6 rounded-full bg-[#FF2D87]/10 border border-[#FF2D87]/30 flex items-center justify-center flex-shrink-0">
        <ArrowDown className="w-3 h-3 text-[#FF2D87]" />
      </div>
      <div className="flex-1 h-px bg-white/[0.06]" />
    </div>

    {/* After */}
    <div className="relative">
      <div className="relative aspect-video w-full">
        <Image
          src={card.afterImg}
          fill
          className="object-cover"
          alt={`After NeamX AI thumbnail maker — ${card.viewLift} CTR boost for ${card.title}`}
          sizes="(max-width: 640px) 82vw, 33vw"
        />
      </div>
      <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-emerald-500/80 text-[10px] font-bold text-white uppercase tracking-widest">
        After
      </div>
    </div>

    {/* Footer */}
    <div className="px-3.5 py-2.5 flex items-center justify-between">
      <div>
        <p className="text-sm font-semibold text-white">{card.creator}</p>
        <p className="text-[11px] text-gray-500">{card.title}</p>
      </div>
      <div className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex-shrink-0">
        <span className="text-sm font-bold text-emerald-400 tabular-nums">{card.viewLift}</span>
        <span className="text-[10px] text-emerald-400/60 ml-0.5">CTR</span>
      </div>
    </div>
  </motion.div>
)

const BeforeAfterSection: React.FC = () => {
  return (
    <section className="py-12 md:py-24 bg-[#0b0b0b]">
      <div className="container mx-auto px-4">
        {/* Heading */}
        <div className="text-center mb-8 md:mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-2 md:mb-3 px-2">
            Same video. Better thumbnail. <br className='lg:hidden' /> 3x the views.
          </h2>
          <p className="text-gray-400 text-sm md:text-lg max-w-xl mx-auto">
            Creators switched to NeamX. Here&apos;s what happened.
          </p>
        </div>

        {/* ── Mobile: horizontal scroll-snap carousel ── */}
        <div className="md:hidden">
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 scrollbar-hide">
            {cards.map((card, i) => (
              <div key={i} className="snap-center flex-shrink-0 w-[82vw]">
                <Card card={card} i={i} />
              </div>
            ))}
          </div>
        </div>

        {/* ── Desktop: 3-col grid ── */}
        <div className="hidden md:grid grid-cols-3 gap-6 max-w-6xl mx-auto">
          {cards.map((card, i) => (
            <Card key={i} card={card} i={i} />
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-2 md:mt-10"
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

export default BeforeAfterSection
