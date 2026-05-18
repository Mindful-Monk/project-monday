'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

const faqs = [
  {
    q: 'What is NeamX?',
    a: 'NeamX is an AI thumbnail generator built specifically for YouTube. Type your video title and get a click-worthy thumbnail in under 60 seconds. No design skills. No Canva. No guesswork.',
  },
  {
    q: 'How do I get started?',
    a: 'Choose a plan, get your credits instantly, and generate your first thumbnail in under 60 seconds. No design skills needed.',
  },
  {
    q: 'How does the AI generate thumbnails?',
    a: 'Type your video title. NeamX reads the topic, mood, and niche — then generates a thumbnail optimized for click-through rate. Every output is YouTube-ready at 1280×720.',
  },
  {
    q: 'Can I use my own face?',
    a: 'Yes. Upload one selfie and your face appears naturally in every thumbnail — correct lighting, correct expression, every time. Or create a Persona with 3 photos for even better consistency across your channel.',
  },
  {
    q: 'How is NeamX different from Canva or ChatGPT?',
    a: 'Canva requires design skills and 20–40 minutes per thumbnail. ChatGPT generates images but knows nothing about YouTube CTR, text placement, or what makes people click. NeamX is built for one job: YouTube thumbnails that get clicked.',
  },
  {
    q: 'Can I edit a thumbnail after generating?',
    a: 'Yes. Type what you want changed — "make the text bigger," "add fire effects," "change the background." The AI applies edits instantly without starting over.',
  },
  {
    q: 'What if I don\'t like the result?',
    a: 'Regenerate with one click, edit with natural language, or try a different style. Most creators find their perfect thumbnail within 2–3 generations.',
  },
  {
    q: 'How do credits work?',
    a: 'Credits are used when you generate or edit thumbnails. Each generation costs 5-6 credits. Visit the pricing page for full plan details.',
  },
  {
    q: 'Do credits expire?',
    a: 'Credits reset on your renewal date. Unused credits do not roll over by default.',
  },
  {
    q: 'Can I buy more credits if I run out?',
    a: 'Yes. You can purchase additional credits anytime without changing your plan.',
  },
  {
    q: 'How do I cancel my subscription?',
    a: 'Log into your account and cancel directly from settings. No emails. No back and forth.',
  },
  {
    q: 'Does NeamX work in any language?',
    a: 'Yes. Type your title in any language — Hindi, Spanish, Arabic, Japanese — and NeamX generates the thumbnail with correctly rendered text.',
  },
  {
    q: 'Is my face data private?',
    a: 'Yes. Uploaded photos are used only to generate your thumbnails and are never shared, sold, or used to train AI models.',
  },
  {
    q: 'Does NeamX work for YouTube Shorts?',
    a: 'Yes. Switch to 9:16 aspect ratio in the generator and NeamX produces a Shorts-optimized thumbnail at the correct dimensions.',
  },
]

function FaqItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false)
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      className={`rounded-2xl overflow-hidden border transition-colors duration-300 ${open
        ? 'border-[#FF2D87]/30 bg-[#FF2D87]/[0.03]'
        : 'border-white/[0.06] hover:border-white/[0.12] bg-transparent'
        }`}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 md:p-6 text-left cursor-pointer group"
      >
        <h3 className="text-sm md:text-base font-semibold text-white pr-4 leading-snug">{q}</h3>
        <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${open ? 'bg-[#FF2D87]/20 rotate-180' : 'bg-white/[0.05] group-hover:bg-white/[0.08]'
          }`}>
          <ChevronDown className={`w-4 h-4 transition-colors duration-300 ${open ? 'text-[#FF2D87]' : 'text-gray-400'}`} />
        </div>
      </button>
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${open ? 'max-h-[500px] pb-5 md:pb-6' : 'max-h-0'}`}>
        <p className="text-gray-400 text-sm leading-relaxed px-5 md:px-6">{a}</p>
      </div>
    </motion.div>
  )
}

const FaqSection: React.FC = () => {
  return (
    <section id='faq' className="py-14 md:py-24 bg-zinc-950 border-t border-white/5">
      <div className="container mx-auto px-4 max-w-3xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8 md:mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-2 md:mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-400 text-sm md:text-base">
            Everything you need to know about NeamX&apos;s AI Thumbnail Generator.
          </p>
        </motion.div>

        {/* FAQ items */}
        <div className="space-y-2.5 md:space-y-3">
          {faqs.map((faq, i) => (
            <FaqItem key={i} q={faq.q} a={faq.a} index={i} />
          ))}
        </div>

      </div>
    </section>
  )
}

export default FaqSection
