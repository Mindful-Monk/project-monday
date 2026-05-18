'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Check, ArrowRight, ShieldCheck } from 'lucide-react'

const plans = [
  {
    name: 'Basic',
    desc: 'For hobbyists getting started.',
    monthly: 9,
    yearly: 7,
    credits: { monthly: 20, yearly: 240 },
    features: [
      'Generate Thumbnails',
      'Edit Thumbnails',
      'Use Your Face',
      'Multi-language Support',
      'Full Commercial License',
    ],
    highlight: false,
    cta: 'Get Started',
  },
  {
    name: 'Plus',
    desc: 'For serious creators who want more.',
    monthly: 29,
    yearly: 24,
    credits: { monthly: 70, yearly: 840 },
    features: [
      'Everything in Basic, plus:',
      '70 Credits / month',
      'Reference Image Support',
      'AI Keyword Generator',
      'Custom Text on Thumbnail',
      'Preset Thumbnail Styles',
      'Social Media Formats',
      'Enhance Thumbnail',
    ],
    highlight: true,
    cta: 'Start Free Trial',
  },
  {
    name: 'Pro',
    desc: 'Agency scale. Unlimited power.',
    monthly: 89,
    yearly: 74,
    credits: { monthly: 220, yearly: 2640 },
    features: [
      'Everything in Plus, plus:',
      '220 Credits / month',
      'All AI Models Access',
      'Advanced Instructions',
      'Priority Support',
      'Early Access Features',
    ],
    highlight: false,
    cta: 'Go Pro',
  },
]

const PricingSection: React.FC = () => {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly')

  return (
    <section id="pricing" className="py-24 md:py-32 bg-white/90 relative border-t border-white/[0.04]">
      {/* Soft pink spotlight behind the section */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#FF2D87]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4 text-[#0A0A0A]">
            Simple, transparent pricing.
          </h2>
          <p className="text-[#A1A1AA] text-base md:text-lg max-w-lg mx-auto mb-10">
            No hidden fees. No per-image charges. Cancel anytime.
          </p>

          {/* Billing Toggle */}
          <div className="flex justify-center items-center gap-3">
            <div className="relative inline-flex p-1 bg-gray-100 border border-black/5 rounded-full">
              <motion.div
                className="absolute top-1 bottom-1 bg-white shadow-sm rounded-full z-0"
                initial={false}
                animate={{
                  x: billing === 'monthly' ? 0 : '100%',
                  width: '50%',
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
              <button
                onClick={() => setBilling('monthly')}
                className={`relative z-10 px-5 py-2 text-sm font-medium transition-colors ${billing === 'monthly' ? 'text-[#0A0A0A]' : 'text-[#A1A1AA]'
                  }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBilling('yearly')}
                className={`relative z-10 px-5 py-2 text-sm font-medium transition-colors ${billing === 'yearly' ? 'text-[#0A0A0A]' : 'text-[#A1A1AA]'
                  }`}
              >
                Yearly
              </button>
            </div>
            <motion.span
              animate={{
                opacity: billing === 'yearly' ? 1 : 0.4,
                scale: billing === 'yearly' ? 1 : 0.9,
              }}
              className="px-2.5 py-1 bg-[#22C55E] text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-sm shadow-[#22C55E]/30"
            >
              Save 50%
            </motion.span>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
          {plans.map((plan, i) => {
            const price = billing === 'monthly' ? plan.monthly : plan.yearly
            const originalPrice = Math.round(price * 2)
            const credits = billing === 'monthly' ? plan.credits.monthly : plan.credits.yearly

            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className={`relative flex flex-col p-8 rounded-3xl transition-all duration-300 ${plan.highlight
                  ? 'bg-[#141414] border-2 border-[#FF2D87]/50 shadow-[0_0_60px_-15px_rgba(255,45,135,0.25)] md:scale-105 z-10'
                  : 'bg-[#0A0A0A] border border-[#141414] hover:border-[#FF2D87]/30'
                  }`}
              >
                {/* Popular badge */}
                {plan.highlight && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-[#FF2D87] text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-lg shadow-[#FF2D87]/30">
                    Most Popular
                  </div>
                )}

                {/* Plan Name & Desc */}
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                  <p className="text-sm text-[#A1A1AA]">{plan.desc}</p>
                </div>

                {/* Price */}
                <div className="mb-6">
                  <span className="text-lg text-[#A1A1AA] line-through font-medium">
                    ${originalPrice}/mo
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl text-[#A1A1AA] font-medium">$</span>
                    <motion.span
                      key={price}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-6xl font-black tracking-tighter text-white"
                    >
                      {price}
                    </motion.span>
                    <span className="text-lg text-[#A1A1AA] font-medium">/mo</span>
                  </div>
                  <p className="text-xs text-[#A1A1AA] mt-2 opacity-80">
                    {billing === 'yearly' ? `Billed $${price * 12} yearly` : 'Billed monthly'} · {credits} credits
                  </p>
                </div>

                {/* Divider */}
                <div className="h-px bg-white/10 mb-6" />

                {/* Features */}
                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feat, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm text-white">
                      <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${plan.highlight ? 'text-[#FF2D87]' : 'text-[#22C55E]'}`} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Link href="/pricing" className="block mt-auto">
                  <button
                    className={`w-full h-13 rounded-2xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${plan.highlight
                      ? 'bg-[#FF2D87] hover:bg-[#FF4D9E] text-white shadow-lg shadow-[#FF2D87]/20 hover:scale-[1.02]'
                      : 'bg-[#141414] hover:bg-white hover:text-[#0A0A0A] border border-white/10 hover:border-white text-white'
                      }`}
                  >
                    {plan.cta}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
              </motion.div>
            )
          })}
        </div>

        {/* Trust line */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 text-[#A1A1AA] text-sm font-medium">
            <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
            <span>Cancel anytime. No questions asked.</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default PricingSection
