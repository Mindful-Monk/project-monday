'use client';

import { useRef, useState } from 'react';
import { BASIC_PLAN_PRICING } from '@/lib/planPricing';
import PlanDialog from './PlanDialog';
import { Sparkles, ArrowRight, ShieldCheck, CheckIcon, X, Users, CreditCard, Star, Info } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { getCashfree } from '@/lib/cashfreeClient';
import { motion } from 'framer-motion';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from '@/context/ToastContext';

// ──────────────────────────────────────────────────────
// FEATURE COPY — what each feature unlocks
// ──────────────────────────────────────────────────────
const FEATURE_DETAILS: Record<string, string> = {
  "Credits": "Credits are used for all actions — generation and edits. Each action costs a different number of credits.",
  "Generate Thumbnail": "Create stunning thumbnails from just your video title in under 60 seconds.",
  "Edit Thumbnail": "Modify and refine your thumbnails with simple text instructions.",
  "Parallel Generations": "Generate or edit multiple thumbnails at the same time.",
  "Custom Faces": "Add your own face into any thumbnail for an authentic, personal look.",
  "Custom Styles": "Train the AI on your thumbnail aesthetic — every generation matches your brand.",
  "Reference Image Support": "Upload any image, logo, or brand asset to guide your thumbnail generation.",
  "Custom Text on Thumbnail": "Add your own text with precise placement, font, and styling control.",
  "Advanced Instructions": "Give detailed, specific instructions to the AI for full creative control.",
  "AI Keyword Generator": "Get optimized keywords and tags for your video to maximize discoverability.",
  "AI Title Generator": "Generate high-CTR video title ideas based on your topic and niche.",
  "Social Media Formats": "Export thumbnails optimized for Instagram, TikTok, YouTube Shorts, and more.",
  "Multi-language Support": "Generate text and content in any language for global audiences.",
  "Private Thumbnails": "Your thumbnails stay private and never appear in the community gallery.",
  "Full Commercial License": "You own 100% of the rights to every thumbnail you generate.",
  "Priority Support": "Get faster response times and dedicated help from our support team.",
  "Early Access Features": "Be the first to try new and experimental features before anyone else.",
};

// Singular forms for features that have countable limits
const SINGULAR_FORMS: Record<string, string> = {
  "Custom Faces": "Custom Face",
  "Custom Styles": "Custom Style",
  "Parallel Generations": "Parallel Generation",
  "Reference Image Support": "Reference Image",
};

const CreditsPlansIndia = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [lowerPack, setLowerPack] = useState<any>(null);
  const checkoutRequest = useRef(false);
  const router = useRouter();
  const { data: session, status } = useSession();
  const toast = useToast();

  const handlePlanButtonClick = async (plan: any, confirmedLowerTier = false) => {
    if (checkoutRequest.current) return;
    if (status !== 'authenticated') {
      router.push('/login');
      return;
    }
    const levels: Record<string, number> = { Basic: 1, Plus: 2, Pro: 3 };
    if (!confirmedLowerTier && session?.user?.subscriptionStatus !== 'expired' && (levels[session?.user?.subscriptionPlan || ''] || 0) > (levels[plan.name] || 0)) {
      setLowerPack(plan);
      return;
    }
    checkoutRequest.current = true;

    const data = {
      customer_id: session?.user?.id,
      customer_phone: '9898989898',
      productId: plan.id
    };

    try {
      setIsLoading(true);
      setSelectedPlan(plan.id);

      const cashfree = await getCashfree();
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/cashfreePayment`, data);
      const paymentSessionId = res.data.data.payment_session_id;
      const checkoutOptions = {
        paymentSessionId,
        returnUrl: `${process.env.NEXT_PUBLIC_API_URL}/thumbnail`,
      };
      await cashfree.checkout(checkoutOptions);
    } catch (error) {
      console.error(error);
      toast.showError("Failed to process payment request");
    } finally {
      checkoutRequest.current = false;
      setIsLoading(false);
      setSelectedPlan(null);
    }
  };

  // Master ordered feature list — drives display order in every plan card
  const ALL_FEATURES = [
    "Credits",
    "Generate Thumbnail",
    "Edit Thumbnail",
    "Custom Faces",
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
      price: BASIC_PLAN_PRICING.indiaOneTime,
      credits: 100,
      desc: 'Start creating AI thumbnails today.',
      thumbnails: 100,
      perCredit: '₹16.6',
      accentColor: 'text-zinc-400',
      borderAccent: 'border-zinc-500/40',
      btnStyle: 'bg-white/10 hover:bg-white/20 text-white border border-white/10 hover:border-white/20',
      features: [
        "Credits",
        "Generate Thumbnail",
        "Edit Thumbnail",
        "Custom Faces",
        "Custom Styles",
        "Advanced Instructions",
        "Custom Text on Thumbnail",
        "AI Keyword Generator",
        "AI Title Generator",
        "Multi-language Support",
        "Private Thumbnails",
        "Full Commercial License",
      ],
      limits: {
        "Custom Faces": 1,
        "Custom Styles": 1,
        "Parallel Generations": 0,
      } as Record<string, number>,
    },
    {
      id: "prod_5WNtnHvbBJfYDPc1UqcdFg",
      name: 'Plus',
      price: 1999,
      credits: 200,
      desc: 'For serious creators scaling their channel.',
      popular: true,
      thumbnails: 200,
      perCredit: '₹15.2',
      accentColor: 'text-pink-500',
      borderAccent: '',
      btnStyle: 'bg-linear-to-r from-pink-600 to-rose-600 text-white hover:brightness-110 shadow-lg shadow-pink-900/30',
      features: [
        "Credits",
        "Generate Thumbnail",
        "Edit Thumbnail",
        "Parallel Generations",
        "Custom Faces",
        "Custom Styles",
        "Reference Image Support",
        "Custom Text on Thumbnail",
        "Advanced Instructions",
        "AI Keyword Generator",
        "AI Title Generator",
        "Social Media Formats",
        "Multi-language Support",
        "Private Thumbnails",
        "Full Commercial License",
      ],
      limits: {

        "Custom Faces": 3,
        "Custom Styles": 3,
        "Reference Image Support": 1,
        "Parallel Generations": 3,
      } as Record<string, number>,
    },
    {
      id: "prod_2dMAyU00glhtpHLDwlAmzZ",
      name: 'Pro',
      price: 4999,
      credits: 500,
      desc: 'For agencies and creators at high volume.',
      bestValue: true,
      thumbnails: 500,
      perCredit: '₹15.0',
      accentColor: 'text-violet-400',
      borderAccent: 'hover:border-violet-500/30',
      btnStyle: 'bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:brightness-110 shadow-lg shadow-violet-900/30',
      features: ALL_FEATURES, // Pro gets everything
      limits: {
        "Custom Faces": 5,
        "Custom Styles": 6,
        "Reference Image Support": 3,
        "Parallel Generations": 6,
      } as Record<string, number>,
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
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-linear-to-r from-pink-600 to-rose-600 text-white text-xs font-bold uppercase tracking-widest rounded-full shadow-lg shadow-pink-600/40 flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 fill-current" />
                      Most Popular
                    </div>
                  )}

                  {/* Best Value Badge */}
                  {isBestValue && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs font-bold uppercase tracking-widest rounded-full shadow-lg shadow-violet-600/40 flex items-center gap-1.5">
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
                    <div className="">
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

                    <div className="text-sm my-5  text-white tracking-tight">
                      Generate up to <span className=' text-pink-500'>  {plan.thumbnails} thumbnails </span>
                    </div>



                    {/* CTA Button */}
                    <button
                      onClick={() => handlePlanButtonClick(plan)}
                      disabled={isLoading}
                      aria-busy={isLoadingThis}
                      aria-label={`Choose ${plan.name} · ₹${plan.price} one-time payment`}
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
                    <div className="space-y-3 flex-1">
                      <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">What's included</p>
                      <TooltipProvider>
                        {ALL_FEATURES.map((feat, i) => {
                          const isIncluded = plan.features.includes(feat);
                          const limit = (plan as any).limits?.[feat];
                          return (
                            <div key={i} className={`flex items-start gap-2.5 text-sm group/feature ${isIncluded ? 'text-gray-400' : 'text-gray-600'}`}>
                              <div className="mt-0.5 min-w-[16px]">
                                {isIncluded ? (
                                  <CheckIcon className={`w-4 h-4 ${isPopular ? 'text-pink-500' : isBestValue ? 'text-violet-400' : plan.accentColor}`} />
                                ) : (
                                  <X className="w-4 h-4 text-zinc-800" />
                                )}
                              </div>
                              <span className={`${isIncluded ? 'text-zinc-300' : 'line-through text-zinc-700'} flex-1 text-sm`}>
                                {isIncluded && feat === "Credits" && (
                                  <span className="mr-1">{plan.credits}</span>
                                )}
                                {isIncluded && limit && feat !== "Credits" && (
                                  <span className="mr-1">{limit}</span>
                                )}
                                {limit === 1 ? (SINGULAR_FORMS[feat] ?? feat) : feat}
                              </span>

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="cursor-help opacity-30 hover:opacity-80 transition-opacity">
                                    <Info className="w-3.5 h-3.5 text-zinc-500" />
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent
                                  side="right"
                                  className="bg-zinc-900 border-white/10 text-gray-300 text-xs max-w-[220px]"
                                >
                                  <p>{FEATURE_DETAILS[feat] || "Feature details unavailable."}</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          );
                        })}
                      </TooltipProvider>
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
      <PlanDialog open={Boolean(lowerPack)} onClose={() => setLowerPack(null)} icon={CreditCard} eyebrow="Review the included features" title={`This pack switches you to ${lowerPack?.name || 'a different plan'}`} description={`Your current plan is ${session?.user?.subscriptionPlan || ''}. Buying this ${lowerPack?.name || ''} credit plan changes your feature tier to ${lowerPack?.name || ''}. Higher-tier features and limits will no longer be included.`} footer={<><button type="button" onClick={() => { if (lowerPack) { const chosen = lowerPack; setLowerPack(null); void handlePlanButtonClick(chosen, true); } }} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#ff2d87] px-4 text-sm font-semibold text-white hover:bg-[#f74b98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400">Continue to ₹{lowerPack?.price?.toLocaleString('en-IN')} checkout</button><button type="button" onClick={() => setLowerPack(null)} className="mt-2 min-h-10 w-full rounded-lg text-xs font-medium text-white/55 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-pink-400">Keep my current features</button></>} />
    </div>
  );
};

export default CreditsPlansIndia;
