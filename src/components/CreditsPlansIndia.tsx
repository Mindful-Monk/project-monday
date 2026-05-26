'use client';

import { useState } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, CheckIcon, X, Users, CreditCard, Star } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { cashfree } from '@/utils';
import { motion } from 'framer-motion';
import { useToast } from '@/context/ToastContext';

const CreditsPlansIndia = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const router = useRouter();
  const { data: session, status } = useSession();
  const toast = useToast();

  const handlePlanButtonClick = async (plan: any) => {
    if (status !== 'authenticated') {
      router.push('/login');
      return;
    }

    const data = {
      customer_id: session?.user?.id,
      customer_phone: '9898989898',
      productId: plan.id
    };

    try {
      setIsLoading(true);
      setSelectedPlan(plan.id);

      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/cashfreePayment`, data);
      const paymentSessionId = res.data.data.payment_session_id;
      const checkoutOptions = {
        paymentSessionId,
        returnUrl: `${process.env.NEXT_PUBLIC_API_URL}/dashboard`,
      };
      cashfree.checkout(checkoutOptions);
    } catch (error) {
      console.error(error);
      toast.showError("Failed to process payment request");
    } finally {
      setIsLoading(false);
      setSelectedPlan(null);
    }
  };

  // Master ordered feature list — drives display order in every plan card
  const ALL_FEATURES = [
    "Generate Thumbnail",
    "Edit Thumbnail",
    "Enhance Thumbnail",
    "Use Your Face",
    "Custom Styles",
    "Advanced Instructions",
    "Custom Text on Thumbnail",
    "AI Keyword Generator",
    "AI Title Generator",
    "Multi-language Support",
    "Private Thumbnails",
    "Full Commercial License",
    "Parallel Generations",
    "Reference Image Support",
    "Social Media Formats",
    "Priority Support",
    "Early Access Features",
  ];

  const plans = [
    {
      id: "prod_Ft4WKaxpswNuKvib0qApC",
      name: 'Basic',
      price: 299,
      credits: 18,
      desc: 'Start creating AI thumbnails today.',
      thumbnails: 6,
      perCredit: '₹16.6',
      accentColor: 'text-zinc-400',
      borderAccent: 'border-zinc-500/40',
      btnStyle: 'bg-white/10 hover:bg-white/20 text-white border border-white/10 hover:border-white/20',
      features: [
        "Generate Thumbnail",
        "Edit Thumbnail",
        "Enhance Thumbnail",
        "Use Your Face",
        "Custom Styles",
        "Advanced Instructions",
        "Custom Text on Thumbnail",
        "AI Keyword Generator",
        "AI Title Generator",
        "Multi-language Support",
        "Private Thumbnails",
        "Full Commercial License",
      ],
    },
    {
      id: "prod_5WNtnHvbBJfYDPc1UqcdFg",
      name: 'Plus',
      price: 699,
      credits: 46,
      desc: 'For serious creators scaling their channel.',
      popular: true,
      thumbnails: 15,
      perCredit: '₹15.2',
      accentColor: 'text-pink-500',
      borderAccent: '',
      btnStyle: 'bg-linear-to-r from-pink-600 to-rose-600 text-white hover:brightness-110 shadow-lg shadow-pink-900/30',
      features: [
        "Generate Thumbnail",
        "Edit Thumbnail",
        "Enhance Thumbnail",
        "Use Your Face",
        "Custom Styles",
        "Advanced Instructions",
        "Custom Text on Thumbnail",
        "AI Keyword Generator",
        "AI Title Generator",
        "Multi-language Support",
        "Private Thumbnails",
        "Full Commercial License",
        "Parallel Generations",
        "Reference Image Support",
        "Social Media Formats",
      ],
    },
    {
      id: "prod_2dMAyU00glhtpHLDwlAmzZ",
      name: 'Pro',
      price: 1499,
      credits: 100,
      desc: 'For agencies and creators at high volume.',
      bestValue: true,
      thumbnails: 33,
      perCredit: '₹15.0',
      accentColor: 'text-violet-400',
      borderAccent: 'hover:border-violet-500/30',
      btnStyle: 'bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:brightness-110 shadow-lg shadow-violet-900/30',
      features: ALL_FEATURES, // Pro gets everything
    },
  ];

  return (
    <div className="relative overflow-hidden mt-20 text-white font-sans">

      {/* ──────────────────────────────────────────────────────
          PRICING CARDS
      ────────────────────────────────────────────────────── */}
      <div className="container mx-auto px-4 relative z-10 pb-20">

        {/* Section Header */}
        <div className="text-center mb-14">
          <p className="text-sm font-bold text-pink-500 uppercase tracking-widest mb-3">Pay As You Go</p>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            Buy Credits. <span className="text-zinc-500">No Subscriptions.</span>
          </h2>
          <p className="text-sm text-zinc-500 max-w-lg mx-auto mt-3">
            Pay once, use anytime you want.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 max-w-5xl mx-auto items-start">
          {plans.map((plan, idx) => {
            const isPopular = plan.popular;
            const isBestValue = (plan as any).bestValue;
            const isHighlighted = isPopular || isBestValue;
            const isLoadingThis = isLoading && selectedPlan === plan.id;

            // Anchored original price for value perception
            const originalPrice = Math.round(plan.price * 1.5);

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`
                  relative rounded-[28px] transition-all duration-300 group
                  ${isHighlighted ? 'md:-mt-4 md:mb-4' : ''}
                `}
              >
                {/* Popular card: gradient border */}
                {isPopular && (
                  <div className="absolute -inset-[1px] rounded-[29px] bg-linear-to-b from-pink-500/60 via-rose-500/20 to-pink-500/60 pointer-events-none" />
                )}
                {isBestValue && (
                  <div className="absolute -inset-[1px] rounded-[29px] bg-gradient-to-b from-violet-500/60 via-blue-500/20 to-violet-500/60 pointer-events-none" />
                )}

                <div className={`
                  relative p-7 sm:p-8 rounded-[28px] h-full flex flex-col
                  ${isPopular
                    ? 'bg-zinc-900/90 backdrop-blur-xl shadow-2xl shadow-pink-900/15'
                    : isBestValue
                      ? 'bg-zinc-900/90 backdrop-blur-xl shadow-2xl shadow-violet-900/15'
                      : ` border border-white/[0.06] ${plan.borderAccent} bg-zinc-900/80`
                  }
                `}>
                  {/* Popular Badge */}
                  {isPopular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-linear-to-r from-pink-600 to-rose-600 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-lg shadow-pink-600/40 flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 fill-current" />
                      Most Popular
                    </div>
                  )}

                  {/* Best Value Badge */}
                  {isBestValue && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-violet-600 to-blue-600 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-lg shadow-violet-600/40 flex items-center gap-1.5">
                      <Star className="w-3 h-3 fill-current" />
                      Best Value
                    </div>
                  )}

                  {/* Popular card ambient glow */}
                  {isPopular && (
                    <div className="absolute inset-0 bg-linear-to-b from-pink-600/[0.06] to-transparent rounded-[28px] pointer-events-none" />
                  )}
                  {isBestValue && (
                    <div className="absolute inset-0 bg-gradient-to-b from-violet-600/[0.06] to-transparent rounded-[28px] pointer-events-none" />
                  )}

                  <div className="relative flex flex-col flex-1">
                    {/* Plan Name & Description */}
                    <div className="mb-6">
                      <h3 className="text-lg font-bold text-white mb-1">{plan.name}</h3>
                      <p className="text-zinc-500 text-sm leading-relaxed">{plan.desc}</p>
                    </div>

                    {/* Pricing Display */}
                    <div className="mb-6">
                      {/* Strikethrough Price */}
                      <span className="text-base text-zinc-600 line-through decoration-pink-500/60 font-semibold">
                        ₹{originalPrice}
                      </span>

                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-2xl text-zinc-500 font-medium">₹</span>
                        <motion.span
                          key={plan.price}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`text-5xl sm:text-6xl font-black tracking-tighter ${isHighlighted ? 'text-white' : 'text-zinc-100'}`}
                        >
                          {plan.price}
                        </motion.span>
                      </div>

                      {/* One-time label */}
                      <div className="mt-2">
                        <span className="text-xs font-medium text-zinc-500">
                          One-time payment
                        </span>
                      </div>
                    </div>

                    {/* Credits Box */}
                    <div className="mb-6 py-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl text-center">
                      <div className="text-2xl font-black text-white tracking-tight">
                        {plan.credits} Credits
                      </div>
                      <div className={`text-xs font-bold mt-2 ${isPopular ? 'text-pink-400' : isBestValue ? 'text-violet-400' : 'text-zinc-400'}`}>
                        Up to {plan.thumbnails} Thumbnails
                      </div>

                    </div>

                    {/* CTA Button */}
                    <button
                      onClick={() => handlePlanButtonClick(plan)}
                      disabled={isLoading}
                      className={`
                        w-full h-12 sm:h-13 rounded-2xl font-bold text-sm transition-all duration-300
                        flex items-center justify-center gap-2 mb-6
                        ${plan.btnStyle}
                        hover:scale-[1.02] active:scale-[0.98]
                      `}
                    >
                      {isLoadingThis ? (
                        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          Buy Now <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    {/* Features */}
                    <div className="space-y-2.5 flex-1">
                      <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-3">What's included</p>
                      {ALL_FEATURES.map((feat, i) => {
                        const isIncluded = plan.features.includes(feat);
                        return (
                          <div key={i} className={`flex items-center gap-2.5 text-sm ${isIncluded ? '' : 'opacity-40'}`}>
                            <div className="min-w-[16px]">
                              {isIncluded ? (
                                <CheckIcon className={`w-4 h-4 ${isPopular ? 'text-pink-500' : isBestValue ? 'text-violet-400' : plan.accentColor}`} />
                              ) : (
                                <X className="w-4 h-4 text-zinc-700" />
                              )}
                            </div>
                            <span className={`text-[13px] ${isIncluded ? 'text-zinc-300' : 'line-through text-zinc-600'}`}>{feat}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ──────────────────────────────────────────────────────
            TRUST BADGES STRIP
        ────────────────────────────────────────────────────── */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm text-zinc-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" />
            <span>Secure Payments</span>
          </div>
          <div className="hidden sm:block w-px h-4 bg-zinc-800" />
          <div className="flex items-center gap-2">
            <Users className="w-4.5 h-4.5 text-emerald-500" />
            <span>550,000+ creators globally</span>
          </div>
          <div className="hidden sm:block w-px h-4 bg-zinc-800" />
          <div className="flex items-center gap-2">
            <CreditCard className="w-4.5 h-4.5 text-emerald-500" />
            <span>UPI, Cards, Net Banking</span>
          </div>
        </div>



        {/* ──────────────────────────────────────────────────────
            SOCIAL PROOF — Single Testimonial
        ────────────────────────────────────────────────────── */}
        <div className="mt-20  max-w-2xl mx-auto">
          <div className="relative border border-white/[0.06] bg-zinc-950/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 text-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-pink-500/[0.04] to-transparent pointer-events-none rounded-3xl" />
            <div className="relative z-10">
              <div className="flex justify-center gap-0.5 mb-5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4.5 h-4.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-base md:text-lg text-zinc-200 font-medium italic leading-relaxed mb-6">
                "Switched from outsourcing to NeamX. My CTR jumped from 4.2% to 7.8% in just two weeks. I'm saving $400/mo and hours of feedback loops."
              </p>
              <div className="flex items-center justify-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-800 flex items-center justify-center font-bold text-white text-sm ring-2 ring-white/10">
                  JH
                </div>
                <div className="text-left">
                  <div className="text-sm font-semibold text-white">Jake Harris</div>
                  <div className="text-xs text-zinc-500">Tech Content Creator • 180k Subscribers</div>
                </div>
              </div>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
};

export default CreditsPlansIndia;