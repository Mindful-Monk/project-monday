'use client';

import React, { useState, useId } from 'react';
import { Plus, Mail, ArrowRight } from 'lucide-react';
import Script from 'next/script';
import { motion, AnimatePresence } from 'framer-motion';

export interface FaqItem {
  question: string;
  answer: React.ReactNode;
  seoAnswer: string;
  category: 'Plans' | 'Features' | 'Billing';
}

export default function FaqAccordion({ items, schemaId, spacing = 'pb-20' }: { items: FaqItem[]; schemaId: string; spacing?: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const accordionId = useId();

  // SEO schema — uses all items regardless of filter
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.seoAnswer,
      },
    })),
  };

  return (
    <section className={`w-full ${spacing} relative overflow-hidden text-white font-sans selection:bg-pink-500/20`}>

      {/* Ambient background */}
      <div className="absolute top-1/3 left-0 w-[500px] h-[500px] bg-purple-900/10 blur-[150px] rounded-full pointer-events-none -translate-y-1/2" />
      <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-pink-900/8 blur-[120px] rounded-full pointer-events-none" />

      <Script
        id={schemaId}
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-3xl">

        {/* ──────────────────────────────────────────────────────
            HEADER
        ────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Questions, answered.
          </h2>

          <p className="text-zinc-500 text-base md:text-lg max-w-xl mx-auto leading-relaxed">
            Everything you need to know before you start creating with NeamX.
          </p>
        </motion.div>


        {/* ──────────────────────────────────────────────────────
            FAQ ACCORDION
        ────────────────────────────────────────────────────── */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {items.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <motion.div
                  key={item.question}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                >
                  <div
                    className={`
                      relative rounded-2xl border transition-all duration-300 overflow-hidden
                      ${isOpen
                        ? 'bg-white/[0.04] border-pink-500/25'
                        : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.035] hover:border-white/[0.1]'
                      }
                    `}
                  >
                    {/* Vertical accent line when open */}
                    {isOpen && (
                      <motion.div
                        layoutId={`accent-${schemaId}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute left-0 top-4 bottom-4 w-[3px] bg-gradient-to-b from-pink-500 to-rose-500 rounded-r-full"
                      />
                    )}

                    <button
                      aria-expanded={isOpen}
                      aria-controls={`${accordionId}-${index}`}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="w-full text-left px-5 md:px-6 py-5 flex items-start gap-4 group"
                    >
                      <span className={`
                        text-base md:text-base font-semibold leading-snug flex-1 transition-colors
                        ${isOpen ? 'text-white' : 'text-zinc-300 group-hover:text-white'}
                      `}>
                        {item.question}
                      </span>

                      {/* Rotating + icon */}
                      <motion.div
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className={`
                          mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0
                          transition-colors duration-300
                          ${isOpen
                            ? 'bg-pink-500/20 text-pink-400'
                            : 'bg-white/[0.06] text-zinc-500 group-hover:bg-white/[0.1] group-hover:text-zinc-300'
                          }
                        `}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </motion.div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: 'easeInOut' }}
                          className="overflow-hidden"
                          id={`${accordionId}-${index}`}
                        >
                          <div className="px-5 md:px-6 pb-5 pr-12">
                            <div className="text-zinc-400 text-sm md:text-base leading-relaxed">
                              {item.answer}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* ──────────────────────────────────────────────────────
            FOOTER CTA — honest, full width
        ────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-14"
        >
          <div className="relative p-6 md:p-8 rounded-2xl bg-zinc-900/60 border border-white/[0.08] backdrop-blur-sm overflow-hidden">
            {/* Ambient glow */}
            <div className="absolute -top-20 -right-20 w-48 h-48 bg-pink-500/10 blur-[80px] rounded-full pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-purple-500/10 blur-[80px] rounded-full pointer-events-none" />

            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-pink-400" />
                </div>
                <div>
                  <h4 className="text-base md:text-lg font-bold text-white mb-1">
                    Didn't find what you're looking for?
                  </h4>
                  <p className="text-sm text-zinc-500 leading-relaxed">
                    Email us at{' '}
                    <a
                      href="mailto:support@neamx.com"
                      className="text-pink-400 hover:text-pink-300 underline-offset-2 hover:underline transition-colors"
                    >
                      support@neamx.com
                    </a>
                    {' '}— we usually reply within a few hours.
                  </p>
                </div>
              </div>

              <a href="mailto:support@neamx.com" className="w-full sm:w-auto shrink-0">
                <button className="w-full sm:w-auto h-11 px-5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.1] hover:border-white/[0.2] text-white font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]">
                  Contact Support
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </a>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
};

