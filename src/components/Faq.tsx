'use client';

import React, { useState, useMemo } from "react";
import {
  Plus,
  Mail,
  HelpCircle,
  ArrowRight,
  Sparkles,
  CreditCard,
  Layers,
  Receipt,
} from "lucide-react";
import Link from "next/link";
import Script from "next/script";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";

// ──────────────────────────────────────────────────────
// TYPES
// ──────────────────────────────────────────────────────
type Category = "All" | "Plans" | "Features" | "Billing";

interface FaqItem {
  question: string;
  answer: React.ReactNode;
  seoAnswer: string;
  category: Exclude<Category, "All">;
}

// ──────────────────────────────────────────────────────
// FAQ DATA — updated to match current feature names
// ──────────────────────────────────────────────────────
const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Plans",
    question: "Can I try NeamX for free?",
    answer: "We don't offer a free tier — it keeps quality high and prevents spam. Our Basic plan at $7/mo (billed yearly) is a low-risk way to experience NeamX.",
    seoAnswer: "We don't offer a free tier to maintain quality and prevent spam. Our Basic plan at $7/mo (billed yearly) is a low-risk way to experience NeamX.",
  },
  {
    category: "Plans",
    question: "What's the difference between Basic, Plus, and Pro?",
    answer: "Basic ($7/mo yearly) gives you 20 credits/month with all core features — generate, edit, enhance, custom text, 1 custom style, and 1 face. Plus ($24/mo yearly) adds reference images, social media formats, 3 styles, and 3 faces — ideal for growing channels. Pro ($74/mo yearly) unlocks priority support, early access, 6 styles, and 5 faces — built for agencies and high-volume creators.",
    seoAnswer: "Basic at $7/mo yearly gives 20 credits/month with all core features. Plus at $24/mo adds reference images, social media formats, 3 styles, and 3 faces. Pro at $74/mo unlocks priority support, early access, and the highest limits.",
  },
  {
    category: "Plans",
    question: "Can I upgrade or downgrade my plan?",
    answer: "Yes — upgrade anytime and you only pay the prorated difference. To downgrade, contact support.",
    seoAnswer: "Yes, you can upgrade anytime with prorated billing. To downgrade, contact support.",
  },
  {
    category: "Features",
    question: "Do I own the thumbnails I create?",
    answer: "100%. Every plan includes a full commercial license — use your thumbnails on YouTube, Instagram, TikTok, client work, or anywhere else without attribution.",
    seoAnswer: "Yes, you own 100% of the commercial rights to every thumbnail you generate. Every plan includes a full commercial license.",
  },
  {
    category: "Features",
    question: "How many credits does a thumbnail cost?",
    answer: "Generating a new thumbnail costs 3-5 credits. Edits cost 1 credit and enhancements cost 2 credits.",
    seoAnswer: "Generating a new thumbnail costs 3 credits. Edits cost 1 credit and enhancements cost 2 credits.",
  },
  {
    category: "Features",
    question: "Are my thumbnails private?",
    answer: "Yes. Every plan includes Private Thumbnails — your generations are never shared in the community gallery without your consent. You stay in full control.",
    seoAnswer: "Yes, every plan includes Private Thumbnails. Your generations are never shared in the community gallery without your consent.",
  },
  {
    category: "Billing",
    question: "How does subscription billing work?",
    answer: "You choose monthly or yearly billing. Credits refresh each cycle and yearly plans save 22% — that's two months free. Yearly credits are issued upfront (12x your monthly amount) and stay valid the entire year.",
    seoAnswer: "Choose monthly or yearly billing. Credits refresh each cycle and yearly plans save 22%, equivalent to two months free.",
  },
  {
    category: "Billing",
    question: "What are extra credits?",
    answer: "If you run out before your next billing cycle, top-up packs start at $5 for 10 extra credits. They're available to active subscribers and never expire.",
    seoAnswer: "Top-up credit packs start at $5 for 10 extra credits. They never expire.",
  },
  {
    category: "Billing",
    question: "Can I cancel anytime?",
    answer: "Yes — one click from your dashboard. You keep full access until the end of your billing period. No hidden fees, no penalties, no awkward cancellation calls.",
    seoAnswer: "Yes, you can cancel anytime with one click. You keep access until the end of your billing period with no penalties.",
  },
  {
    category: "Billing",
    question: "Can I get a refund?",
    answer: (
      <span>
        If NeamX isn't working for you, email us for a refund. Full details in our{' '}
        <Link
          href="/refund-policy"
          className="text-pink-400 hover:text-pink-300 underline underline-offset-2 decoration-pink-400/40 hover:decoration-pink-300 transition-colors"
        >
          refund policy
        </Link>
        .
      </span>
    ),
    seoAnswer: "Email us within for a refund. See our refund policy at /refund-policy.",
  },
];

// ──────────────────────────────────────────────────────
// MAIN COMPONENT
// ──────────────────────────────────────────────────────
const Faq = () => {
  const [selectedCategory, setSelectedCategory] = useState<Category>("All");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const filteredItems = useMemo(
    () =>
      selectedCategory === "All"
        ? FAQ_ITEMS
        : FAQ_ITEMS.filter((item) => item.category === selectedCategory),
    [selectedCategory]
  );

  // SEO schema — uses all items regardless of filter
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.seoAnswer,
      },
    })),
  };

  const handleCategoryChange = (category: Category) => {
    setSelectedCategory(category);
    setOpenIndex(null); // Close any open item when switching
  };

  return (
    <section className="w-full pb-20 relative overflow-hidden text-white font-sans selection:bg-pink-500/20">

      {/* Ambient background */}
      <div className="absolute top-1/3 left-0 w-[500px] h-[500px] bg-purple-900/10 blur-[150px] rounded-full pointer-events-none -translate-y-1/2" />
      <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-pink-900/8 blur-[120px] rounded-full pointer-events-none" />

      <Script
        id="faq-accordion-schema"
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
            {filteredItems.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <motion.div
                  key={`${selectedCategory}-${item.question}`}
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
                        layoutId={`accent-${selectedCategory}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute left-0 top-4 bottom-4 w-[3px] bg-gradient-to-b from-pink-500 to-rose-500 rounded-r-full"
                      />
                    )}

                    <button
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="w-full text-left px-5 md:px-6 py-5 flex items-start gap-4 group"
                    >
                      <span className={`
                        text-[15px] md:text-base font-semibold leading-snug flex-1 transition-colors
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
                        >
                          <div className="px-5 md:px-6 pb-5 pr-12">
                            <div className="text-zinc-400 text-sm md:text-[15px] leading-relaxed">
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

export default Faq;