'use client';

import { useState } from 'react';
import { Check, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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

export default function FeatureComparisonRows({ plans }: { plans: { name: 'Basic' | 'Plus' | 'Pro'; popular?: boolean; bestValue?: boolean }[] }) {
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
return <>
{SECTIONS.map((section) => {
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
                    <div className={`p-5 ${plans[1].popular ? 'col-start-3 bg-pink-500/[0.02]' : ''}`} />
                    <div className={`p-5 ${plans[2].bestValue ? 'bg-violet-500/[0.02]' : ''}`} />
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
                            {plans.map((plan) => (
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
</>;
}
