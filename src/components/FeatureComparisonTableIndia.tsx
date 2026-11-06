'use client';

import { ArrowRight } from 'lucide-react';
import FeatureComparisonRows from './FeatureComparisonRows';
import { motion } from 'framer-motion';

// ──────────────────────────────────────────────────────
// PLANS — INR one-time pricing
// ──────────────────────────────────────────────────────
interface Plan {
  name: 'Basic' | 'Plus' | 'Pro';
  price: number;
  credits: number;
  popular?: boolean;
  bestValue?: boolean;
}

const PLANS: Plan[] = [
  { name: 'Basic', price: 999, credits: 18 },
  { name: 'Plus', price: 1999, credits: 46, popular: true },
  { name: 'Pro', price: 4999, credits: 100, bestValue: true },
];

// ──────────────────────────────────────────────────────
// MAIN COMPONENT
// ──────────────────────────────────────────────────────
const FeatureComparisonTableIndia = ({
  onSelectPlan,
}: {
  onSelectPlan?: (plan: string) => void;
}) => {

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
                HEADER ROW — one-time pricing (no toggle)
            ────────────────────────────────────────────────────── */}
            <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] border-b border-white/[0.06]">

              {/* Info Cell */}
              <div className="p-6 flex items-end">
                <span className="text-xs text-zinc-500 font-medium uppercase tracking-widest">

                </span>
              </div>

              {/* Plan Header Cells */}
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`p-6 relative ${plan.popular
                    ? 'bg-pink-500/[0.04]'
                    : plan.bestValue
                      ? 'bg-violet-500/[0.04]'
                      : ''
                    }`}
                >
                  {plan.popular && (
                    <div className="absolute top-3 right-3 px-2 py-0.5 bg-pink-500/15 text-pink-400 text-xs font-bold uppercase tracking-wider rounded-full border border-pink-500/20">
                      Popular
                    </div>
                  )}
                  {plan.bestValue && (
                    <div className="absolute top-3 right-3 px-2 py-0.5 bg-violet-500/15 text-violet-400 text-xs font-bold uppercase tracking-wider rounded-full border border-violet-500/20">
                      Best Value
                    </div>
                  )}

                  <h3 className="text-2xl font-bold mb-3">{plan.name}</h3>

                  <div className="mb-1">
                    <span className="text-2xl font-black">₹{plan.price}</span>
                    <span className="text-sm text-zinc-500 ml-1">one-time</span>
                  </div>
                  {/* <p className="text-sm text-zinc-500 mb-4">{plan.credits} credits included</p> */}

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
                    Buy Now
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button> */}
                </div>
              ))}
            </div>

            {/* ──────────────────────────────────────────────────────
                FEATURE SECTIONS
            ────────────────────────────────────────────────────── */}
            <FeatureComparisonRows plans={PLANS} />

            {/* Bottom CTA Row */}
            {/* <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] border-t border-white/[0.06] bg-zinc-950/60">
              <div className="p-5 flex items-center">
                <span className="text-sm text-zinc-500">Ready to buy?</span>
              </div>
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`p-5 ${plan.popular
                    ? 'bg-pink-500/[0.02]'
                    : plan.bestValue
                      ? 'bg-violet-500/[0.02]'
                      : ''
                    }`}
                >
                  <button
                    onClick={() => onSelectPlan?.(plan.name)}
                    className={`
                      w-full h-9 rounded-lg font-bold text-sm transition-all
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
                    Buy {plan.name}
                  </button>
                </div>
              ))}
            </div> */}

          </div>
        </div>
      </div>

      {/* Footnote */}
      <p className="text-center text-xs text-zinc-600 mt-6">
        Credits never expire • Full commercial license on all plans
      </p>
    </div>
  );
};

export default FeatureComparisonTableIndia;
