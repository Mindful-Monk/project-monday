'use client';

import { useState } from 'react';
import { Check, X, ArrowRight, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ──────────────────────────────────────────────────────
// TYPES
// ──────────────────────────────────────────────────────
type CellValue = string | boolean;

interface Feature {
  name: string;
  subtitle?: string; // credit cost or descriptor
  values: {
    Basic: CellValue;
    Plus: CellValue;
    Pro: CellValue;
  };
}

interface Section {
  name: string;
  features: Feature[];
  collapsible?: boolean;
}

// ──────────────────────────────────────────────────────
// FEATURE STRUCTURE — grouped by category
// ──────────────────────────────────────────────────────
const SECTIONS: Section[] = [
  {
    name: 'Core',
    features: [
      {
        name: 'Generate Thumbnail',
        // subtitle: '3 credits / thumbnail',
        values: { Basic: true, Plus: true, Pro: true },
      },
      {
        name: 'Edit Thumbnail',
        // subtitle: '1 credit / edit',
        values: { Basic: true, Plus: true, Pro: true },
      },
      {
        name: 'Enhance Thumbnail',
        // subtitle: '1 credit / enhance',
        values: { Basic: true, Plus: true, Pro: true },
      },
      {
        name: 'Parallel Generations',
        subtitle: 'Generate side-by-side',
        values: { Basic: '1 at a time', Plus: '3 at a time', Pro: '6 at a time' },
      },
    ],
  },
  {
    name: 'Creative Tools',
    features: [
      {
        name: 'Use Your Face',
        subtitle: 'Upload reference faces',
        values: { Basic: '1 face', Plus: '3 faces', Pro: '5 faces' },
      },
      {
        name: 'Custom Styles',
        subtitle: 'Train AI on your aesthetic',
        values: { Basic: '1 style', Plus: '3 styles', Pro: '6 styles' },
      },
      {
        name: 'Reference Image Support',
        subtitle: 'Upload brand assets',
        values: { Basic: false, Plus: '1 image', Pro: '3 images' },
      },
      {
        name: 'Custom Text on Thumbnail',
        values: { Basic: true, Plus: true, Pro: true },
      },
      {
        name: 'Advanced Instructions',
        subtitle: 'Detailed AI prompts',
        values: { Basic: true, Plus: true, Pro: true },
      },
    ],
  },
  {
    name: 'Discovery',
    features: [
      {
        name: 'AI Keyword Generator',
        values: { Basic: true, Plus: true, Pro: true },
      },
      {
        name: 'AI Title Generator',
        values: { Basic: true, Plus: true, Pro: true },
      },
    ],
  },
  {
    name: 'Export & Reach',
    collapsible: true,
    features: [
      {
        name: 'Social Media Formats',
        subtitle: 'Instagram, TikTok, Shorts',
        values: { Basic: false, Plus: true, Pro: true },
      },
      {
        name: 'Multi-language Support',
        values: { Basic: true, Plus: true, Pro: true },
      },
    ],
  },
  {
    name: 'Account & Privacy',
    collapsible: true,
    features: [
      {
        name: 'Private Thumbnails',
        subtitle: 'Not in community gallery',
        values: { Basic: true, Plus: true, Pro: true },
      },
      {
        name: 'Full Commercial License',
        subtitle: 'You own 100% rights',
        values: { Basic: true, Plus: true, Pro: true },
      },
      {
        name: 'Priority Support',
        values: { Basic: false, Plus: false, Pro: true },
      },
      {
        name: 'Early Access Features',
        values: { Basic: false, Plus: false, Pro: true },
      },
    ],
  },
];

// ──────────────────────────────────────────────────────
// PLANS — pricing data
// ──────────────────────────────────────────────────────
interface Plan {
  name: 'Basic' | 'Plus' | 'Pro';
  monthly: number;
  yearly: number;
  popular?: boolean;
  bestValue?: boolean;
  accent?: string;
}

const PLANS: Plan[] = [
  { name: 'Basic', monthly: 9, yearly: 7 },
  { name: 'Plus', monthly: 29, yearly: 24, popular: true },
  { name: 'Pro', monthly: 89, yearly: 74, bestValue: true },
];

// ──────────────────────────────────────────────────────
// CELL RENDERER
// ──────────────────────────────────────────────────────
const CellContent = ({ value, isPopular, isBestValue }: { value: CellValue; isPopular: boolean; isBestValue: boolean }) => {
  if (value === true) {
    return (
      <div className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${isBestValue ? 'bg-violet-500/10' : 'bg-emerald-500/10'}`}>
        <Check className={`w-3.5 h-3.5 ${isPopular ? 'text-pink-400' : isBestValue ? 'text-violet-400' : 'text-emerald-400'}`} />
      </div>
    );
  }
  if (value === false) {
    return (
      <div className="inline-flex items-center justify-center w-6 h-6">
        <X className="w-3.5 h-3.5 text-zinc-700" />
      </div>
    );
  }
  return (
    <span className={`text-sm font-medium ${isPopular ? 'text-pink-300' : isBestValue ? 'text-violet-300' : 'text-zinc-200'}`}>
      {value}
    </span>
  );
};

// ──────────────────────────────────────────────────────
// MAIN COMPONENT
// ──────────────────────────────────────────────────────
const FeatureComparisonTable = ({ onSelectPlan }: { onSelectPlan?: (plan: string) => void }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() => {
    // All non-collapsible sections are expanded by default; collapsible ones start collapsed
    const initial: Record<string, boolean> = {};
    SECTIONS.forEach((s) => {
      initial[s.name] = !s.collapsible;
    });
    return initial;
  });

  const toggleSection = (sectionName: string) => {
    setExpandedSections((prev) => ({ ...prev, [sectionName]: !prev[sectionName] }));
  };

  const getPrice = (plan: Plan) => (billingCycle === 'monthly' ? plan.monthly : plan.yearly);

  return (
    <div className="text-white">
      {/* Section Title */}
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase">
          Compare Plans
        </h2>
      </div>

      {/* Table Container */}
      <div className="max-w-6xl mx-auto rounded-3xl border border-white/[0.06] bg-zinc-950/40 overflow-hidden">
        <div className="overflow-x-auto scrollbar-hide">
          <div className="min-w-[860px]">

            {/* ──────────────────────────────────────────────────────
                HEADER ROW — Toggle + Plan Cards
            ────────────────────────────────────────────────────── */}
            <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] border-b border-white/[0.06]">
              {/* Toggle Cell */}
              <div className="p-6 flex items-center">
                <button
                  onClick={() => setBillingCycle(billingCycle === 'yearly' ? 'monthly' : 'yearly')}
                  className="group inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.07] transition-colors"
                >
                  <span className="text-sm font-semibold text-zinc-300">
                    Annual <span className="text-pink-400 font-bold">22% OFF</span>
                  </span>
                  <div className={`relative w-10 h-5 rounded-full transition-colors ${billingCycle === 'yearly' ? 'bg-pink-500' : 'bg-zinc-700'}`}>
                    <motion.div
                      className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-md"
                      animate={{ x: billingCycle === 'yearly' ? 22 : 2 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </div>
                </button>
              </div>

              {/* Plan Header Cells */}
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`p-6 relative ${plan.popular ? 'bg-pink-500/[0.04]' : plan.bestValue ? 'bg-violet-500/[0.04]' : ''}`}
                >
                  {plan.popular && (
                    <div className="absolute top-3 right-3 px-2 py-0.5 bg-pink-500/15 text-pink-400 text-[10px] font-bold uppercase tracking-wider rounded-full border border-pink-500/20">
                      Popular
                    </div>
                  )}
                  {plan.bestValue && (
                    <div className="absolute top-3 right-3 px-2 py-0.5 bg-violet-500/15 text-violet-400 text-[10px] font-bold uppercase tracking-wider rounded-full border border-violet-500/20">
                      Best Value
                    </div>
                  )}

                  <h3 className="text-2xl font-bold mb-3">{plan.name}</h3>

                  <div className="mb-1">
                    <span className="text-2xl font-black">${getPrice(plan)}</span>
                    <span className="text-sm text-zinc-500 ml-1">/month</span>
                  </div>
                  <p className="text-xs text-zinc-500 mb-4">
                    {billingCycle === 'yearly' ? `Billed $${getPrice(plan) * 12} yearly` : 'Billed monthly'}
                  </p>

                  {/* <button
                    onClick={() => onSelectPlan?.(plan.name)}
                    className={`
                      w-full h-10 rounded-xl font-bold text-sm transition-all
                      flex items-center justify-center gap-2
                      ${plan.popular
                        ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white hover:brightness-110 shadow-lg shadow-pink-900/30'
                        : plan.bestValue
                          ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:brightness-110 shadow-lg shadow-violet-900/30'
                          : 'bg-white/[0.06] hover:bg-white/[0.1] text-white border border-white/[0.08]'
                      }
                      hover:scale-[1.02] active:scale-[0.98]
                    `}
                  >
                    Get {plan.name}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button> */}
                </div>
              ))}
            </div>

            {/* ──────────────────────────────────────────────────────
                FEATURE SECTIONS
            ────────────────────────────────────────────────────── */}
            {SECTIONS.map((section, sectionIdx) => {
              const isExpanded = expandedSections[section.name];
              return (
                <div key={section.name}>
                  {/* Section Header */}
                  <button
                    onClick={() => section.collapsible && toggleSection(section.name)}
                    className={`
                      w-full grid grid-cols-[1.4fr_1fr_1fr_1fr] border-b border-white/[0.04]
                      ${section.collapsible ? 'hover:bg-white/[0.02] cursor-pointer' : 'cursor-default'}
                      transition-colors
                    `}
                  >
                    <div className="p-5 flex items-center gap-2">
                      <span className="text-lg font-bold text-white">{section.name}</span>
                      {section.collapsible && (
                        <ChevronDown
                          className={`w-4 h-4 text-zinc-500 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                        />
                      )}
                    </div>
                    <div className={`p-5 ${PLANS[1].popular ? 'col-start-3 bg-pink-500/[0.02]' : ''}`} />
                    <div className={`p-5 ${PLANS[2].bestValue ? 'bg-violet-500/[0.02]' : ''}`} />
                  </button>

                  {/* Feature Rows */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        {section.features.map((feature, featIdx) => (
                          <motion.div
                            key={feature.name}
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: featIdx * 0.03 }}
                            className="grid grid-cols-[1.4fr_1fr_1fr_1fr] border-b border-white/[0.04] hover:bg-white/[0.015] transition-colors group"
                          >
                            {/* Feature Name + Subtitle */}
                            <div className="p-4 px-5">
                              <div className="text-sm font-medium text-zinc-200">{feature.name}</div>
                              {feature.subtitle && (
                                <div className="text-xs text-zinc-500 mt-0.5">{feature.subtitle}</div>
                              )}
                            </div>

                            {/* Plan Value Cells */}
                            {PLANS.map((plan) => (
                              <div
                                key={plan.name}
                                className={`p-4 flex items-center justify-center text-center ${plan.popular ? 'bg-pink-500/[0.02]' : plan.bestValue ? 'bg-violet-500/[0.02]' : ''}`}
                              >
                                <CellContent value={feature.values[plan.name]} isPopular={!!plan.popular} isBestValue={!!plan.bestValue} />
                              </div>
                            ))}
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {/* Bottom CTA Row */}
            {/* <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] border-t border-white/[0.06] bg-zinc-950/60">
              <div className="p-5 flex items-center">
                <span className="text-xs text-zinc-500">Ready to start?</span>
              </div>
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`p-5 ${plan.popular ? 'bg-pink-500/[0.02]' : plan.bestValue ? 'bg-violet-500/[0.02]' : ''}`}
                >
                  <button
                    onClick={() => onSelectPlan?.(plan.name)}
                    className={`
                      w-full h-9 rounded-lg font-bold text-xs transition-all
                      flex items-center justify-center gap-1.5
                      ${plan.popular
                        ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white hover:brightness-110'
                        : plan.bestValue
                          ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:brightness-110'
                          : 'bg-white/[0.06] hover:bg-white/[0.1] text-white border border-white/[0.08]'
                      }
                      hover:scale-[1.02] active:scale-[0.98]
                    `}
                  >
                    Get {plan.name}
                  </button>
                </div>
              ))}
            </div> */}

          </div>
        </div>
      </div>

      {/* Footnote */}
      <p className="text-center text-xs text-zinc-600 mt-6">
        Cancel anytime • No questions asked
      </p>
    </div>
  );
};

export default FeatureComparisonTable;