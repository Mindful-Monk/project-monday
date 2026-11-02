'use client';

import { useRef, useState } from 'react';
import { BASIC_PLAN_PRICING } from '@/lib/planPricing';
import { ArrowRight, ShieldCheck, Check, CheckIcon, X, Info, Zap, Star, Users, Lock, RefreshCw, ChevronDown } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useToast } from '@/context/ToastContext';
import SubscriptionUpgradeModal from './SubscriptionUpgradeModal';
import Link from 'next/link';

// ──────────────────────────────────────────────────────
// FEATURE COPY — what each feature unlocks
// ──────────────────────────────────────────────────────
const FEATURE_DETAILS: Record<string, string> = {
  // Core actions
  "Credits": "Credits are used for all actions — generation and edits. Each action costs a different number of credits.",
  "Generate Thumbnail": "Create stunning thumbnails from just your video title in under 60 seconds.",
  "Edit Thumbnail": "Modify and refine your thumbnails with simple text instructions.",

  // Speed differentiator
  "Parallel Generations": "Generate or edit multiple thumbnails at the same time.",

  // Personalization & creative power
  "Custom Faces": "Add your own face into any thumbnail for an authentic, personal look.",
  "Custom Styles": "Train the AI on your thumbnail aesthetic — every generation matches your brand.",
  "Reference Image Support": "Upload any image, logo, or brand asset to guide your thumbnail generation.",
  "Custom Text on Thumbnail": "Add your own text with precise placement, font, and styling control.",
  "Advanced Instructions": "Give detailed, specific instructions to the AI for full creative control.",

  // Discovery tools
  "AI Keyword Generator": "Get optimized keywords and tags for your video to maximize discoverability.",
  "AI Title Generator": "Generate high-CTR video title ideas based on your topic and niche.",

  // Format and reach
  "Social Media Formats": "Export thumbnails optimized for Instagram, TikTok, YouTube Shorts, and more.",
  "Multi-language Support": "Generate text and content in any language for global audiences.",

  // Trust and privacy
  "Private Thumbnails": "Your thumbnails stay private and never appear in the community gallery.",
  "Full Commercial License": "You own 100% of the rights to every thumbnail you generate.",
  "Access to All AI Models": "Get access to all our AI models",

  // Pro-only perks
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

// Master ordered feature list — drives display order in every plan card
const ALL_FEATURES: string[] = [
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

// ──────────────────────────────────────────────────────
// FAQ — addresses common purchase objections
// ──────────────────────────────────────────────────────
const FAQS = [
  {
    q: "How do credits work?",
    a: "Each thumbnail generation uses 3 credits. Edits use 1 credit each. Unused credits roll over month to month on yearly plans.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes — cancel with one click from your dashboard. You keep access until the end of your billing period.",
  },
  {
    q: "Do I own the thumbnails I create?",
    a: "100%. Every plan includes a full commercial license — use them on YouTube, Instagram, TikTok, anywhere.",
  },
  {
    q: "What if I need more credits?",
    a: "Top-up packs start at $5 for 10 extra credits. Available from your dashboard anytime.",
  },
  {
    q: "Is there a free trial or refund?",
    a: "We offer a 14-day money-back guarantee on all paid plans — no questions asked.",
  },
  {
    q: "Can I upgrade or downgrade later?",
    a: "Upgrade anytime — you only pay the prorated difference. Downgrades take effect at your next billing cycle.",
  },
];

const PricingPlans = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Upgrade Modal State
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [upgradePreviewData, setUpgradePreviewData] = useState<any>(null);
  const [pendingUpgradePlan, setPendingUpgradePlan] = useState<any>(null);
  const planRequest = useRef(false);

  const router = useRouter();
  const { status, data: session } = useSession();
  const toast = useToast();

  const handlePlanButtonClick = async (plan: any) => {
    if (planRequest.current) return;
    if (status !== "authenticated") {
      router.push('/login');
      return;
    }

    const productId = billingCycle === 'monthly' ? plan.monthly.id : plan.yearly.id;
    planRequest.current = true;
    let openedUpgradeModal = false;

    try {
      setIsLoading(true);
      setSelectedPlan(plan.id);

      const planLevels: Record<string, number> = { "Basic": 1, "Plus": 2, "Pro": 3 };
      const user = session?.user;
      const currentLevel = user?.subscriptionStatus === 'expired' ? 0 : planLevels[user?.subscriptionPlan || ""] || 0;
      const targetLevel = planLevels[plan.name] || 0;

      const isDowngrade = currentLevel > 0 && targetLevel < currentLevel;
      if (isDowngrade) {
        toast.showWarning("Please contact support to downgrade your plan.");
        return;
      }

      if (currentLevel > 0 && targetLevel > currentLevel) {
        const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/upgradeSubscription`, {
          productId: productId,
          userId: session?.user?.id,
          userEmail: session?.user?.email,
          action: 'preview'
        });

        if (response.data.success && response.data.data) {
          setPendingUpgradePlan({ ...plan, quotedProductId: productId });
          setUpgradePreviewData(response.data.data);
          setIsUpgradeModalOpen(true);
          openedUpgradeModal = true;
        } else {
          toast.showError(response.data.message || "Failed to load upgrade options.");
        }
      } else {
        const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/subscriptionDodopayments`, {
          productId: productId,
          userId: session?.user?.id,
          userEmail: session?.user?.email,
        });
        window.location.href = response.data.data;
      }
    } catch (error: any) {
      console.error("Plan action error:", error);
      toast.showError(error.response?.data?.message || "Failed to process request");
    } finally {
      planRequest.current = false;
      setIsLoading(false);
      if (!openedUpgradeModal) {
        setSelectedPlan(null);
      }
    }
  };

  const handleConfirmUpgrade = async () => {
    if (!pendingUpgradePlan || !upgradePreviewData) throw new Error("Your upgrade quote is no longer available. Please select the plan again.");
    const productId = pendingUpgradePlan.quotedProductId;
    if (!productId) throw new Error("Please select the plan again to refresh your upgrade quote.");

    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/upgradeSubscription`, {
        productId: productId,
        userId: session?.user?.id,
        userEmail: session?.user?.email,
        action: 'upgrade'
      });

      if (response.data.success) {
        setIsUpgradeModalOpen(false);
        toast.showSuccess("Subscription upgraded successfully! It may take a moment to reflect.");
        window.location.reload();
      } else {
        throw new Error(response.data.message || "Upgrade failed. Please try again.");
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || "Failed to confirm upgrade. Please try again.");
    }
  };

  // ──────────────────────────────────────────────────────
  // PLANS — features + per-feature quantity limits
  // ──────────────────────────────────────────────────────
  const plans = [
    {
      id: "basic",
      name: 'Basic',
      monthly: { price: BASIC_PLAN_PRICING.monthlyUsd, id: "pdt_29gaEK10xqxVdT4jPDPJY", credits: 50 },
      yearly: { price: BASIC_PLAN_PRICING.yearlyMonthlyUsd, id: "pdt_d8QqZSJZlqMBI8Yz4s72E", credits: 600 },
      thumbnails: 50,
      features: [
        "Credits",
        "Generate Thumbnail",
        "Edit Thumbnail",
        "Custom Faces",
        "Custom Styles",
        "Custom Text on Thumbnail",
        "Advanced Instructions",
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
      desc: 'Start creating AI thumbnails today.',
      gradient: 'from-gray-400 to-gray-400',
      accentColor: 'text-zinc-400',
      borderAccent: 'border-zinc-500/40',
      btnStyle: 'bg-white/20 text-white border border-white/10 border-white/20',
    },
    {
      id: "plus",
      name: 'Plus',
      popular: true,
      monthly: { price: 29, id: "pdt_jC8Dlk43ygEva1ZEy6Rjx", credits: 170 },
      thumbnails: 170,
      yearly: { price: 24, id: "pdt_H5JH9GRMVLL7bJJUlT894", credits: 2040 },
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
      desc: 'For serious creators scaling their channel.',
      gradient: 'from-pink-500 to-rose-500',
      accentColor: 'text-pink-500',
      borderAccent: '',
      btnStyle: 'bg-gradient-to-r from-pink-600 to-rose-600 text-white hover:brightness-110 shadow-lg shadow-pink-900/30',
    },
    {
      id: "pro",
      name: 'Pro',
      bestValue: true,
      monthly: { price: 89, id: "pdt_Oeircq7YmGIC1FjGlOjuM", credits: 530 },
      thumbnails: 530,
      yearly: { price: 74, id: "pdt_RQFlsEURFBhr8XBqfIydH", credits: 6360 },
      features: ALL_FEATURES, // Pro gets everything
      limits: {
        "Custom Faces": 5,
        "Custom Styles": 6,
        "Reference Image Support": 3,
        "Parallel Generations": 6,
      } as Record<string, number>,
      desc: 'For agencies and creators at high volume.',
      gradient: 'from-violet-400 to-blue-500',
      accentColor: 'text-violet-400',
      borderAccent: 'hover:border-violet-500/30',
      btnStyle: 'bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:brightness-110 shadow-lg shadow-violet-900/30',
    },
  ];

  return (
    <div className="relative overflow-hidden text-white font-sans mt-20">

      <div className="container mx-auto px-4 relative z-10 pb-20">

        {/* ──────────────────────────────────────────────────────
            HEADER — outcome-focused, creator-native
        ────────────────────────────────────────────────────── */}
        <div className="text-center mb-14">
          {/* <p className="text-sm font-bold text-pink-500 uppercase tracking-widest mb-3">Pricing</p> */}
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            Higher CTR. <span className=" text-zinc-500 ">Less work.</span>
          </h2>
          <p className="text-zinc-400 text-base md:text-lg max-w-xl mx-auto mb-10">
            Generate viral thumbnails in under a minute.
          </p>

          {/* Billing Toggle */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3">
            <div className="relative">
              <div className="relative p-1 bg-zinc-900 border border-white/10 rounded-full flex items-center">
                <motion.div
                  className="absolute top-1 bottom-1 bg-zinc-800 rounded-full shadow-sm z-0"
                  initial={false}
                  animate={{
                    x: billingCycle === 'monthly' ? 0 : '92%',
                    width: '50%'
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
                <button
                  onClick={() => setBillingCycle('monthly')}
                  aria-pressed={billingCycle === 'monthly'}
                  className={`relative z-10 px-6 py-2 text-sm font-medium transition-colors ${billingCycle === 'monthly' ? 'text-white' : 'text-gray-500'}`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('yearly')}
                  aria-pressed={billingCycle === 'yearly'}
                  className={`relative z-10 px-6 py-2 text-sm font-medium transition-colors ${billingCycle === 'yearly' ? 'text-white' : 'text-gray-500'}`}
                >
                  Yearly
                </button>
              </div>
            </div>

            <motion.div
              animate={{
                opacity: billingCycle === 'yearly' ? 1 : 0.4,
                scale: billingCycle === 'yearly' ? 1 : 0.9,
              }}
              className="px-3 py-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider rounded-full"
            >
              Save 22% • 2 months free
            </motion.div>
          </div>
        </div>

        {/* ──────────────────────────────────────────────────────
            PRICING CARDS
        ────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 max-w-5xl mx-auto items-start">

          {plans.map((plan, idx) => {
            const isPopular = plan.popular;
            const isBestValue = (plan as any).bestValue;
            const isHighlighted = isPopular || isBestValue;
            const isLoadingThis = isLoading && selectedPlan === plan.id;

            const currentPlanData = billingCycle === 'monthly' ? plan.monthly : plan.yearly;
            const price = currentPlanData.price;
            const originalPrice = Math.round(price * 1.8);

            const user = session?.user;
            const userPlan = user?.subscriptionPlan;
            const planLevels: Record<string, number> = { "Basic": 1, "Plus": 2, "Pro": 3 };
            const expiredPlan = user?.subscriptionStatus === 'expired';
            const currentLevel = expiredPlan ? 0 : planLevels[userPlan || ""] || 0;
            const targetLevel = planLevels[plan.name] || 0;
            const isCurrentPlan = userPlan === plan.name && !expiredPlan;
            const isUpgrade = currentLevel > 0 && targetLevel > currentLevel;
            const isDowngrade = currentLevel > 0 && targetLevel < currentLevel;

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
                {isPopular && (
                  <div className="absolute -inset-[1px] rounded-[29px] bg-gradient-to-b from-pink-500/60 via-rose-500/20 to-pink-500/60 pointer-events-none" />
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

                  {isPopular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-bold uppercase tracking-widest rounded-full shadow-lg shadow-pink-600/40 flex items-center gap-1.5">
                      <Zap className="w-3 h-3 fill-current" />
                      Most Popular
                    </div>
                  )}

                  {isBestValue && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs font-bold uppercase tracking-widest rounded-full shadow-lg shadow-violet-600/40 flex items-center gap-1.5">
                      <Star className="w-3 h-3 fill-current" />
                      Best Value
                    </div>
                  )}

                  {isPopular && (
                    <div className="absolute inset-0 bg-gradient-to-b from-pink-600/[0.06] to-transparent rounded-[28px] pointer-events-none" />
                  )}
                  {isBestValue && (
                    <div className="absolute inset-0 bg-gradient-to-b from-violet-600/[0.06] to-transparent rounded-[28px] pointer-events-none" />
                  )}

                  <div className="relative flex flex-col flex-1">
                    {/* Plan Name & Description */}
                    <div className="mb-6">
                      <h3 className="md:text-3xl text-xl font-bold text-white mb-1">{plan.name}</h3>
                      <p className="text-zinc-500 text-sm leading-relaxed">{plan.desc}</p>
                    </div>

                    {/* Pricing Display */}
                    <div className="">
                      <span className="text-base text-zinc-600 line-through decoration-pink-500/60 font-semibold">
                        ${originalPrice}/mo
                      </span>

                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-2xl text-zinc-500 font-medium">$</span>
                        <motion.span
                          key={price}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`text-5xl sm:text-6xl font-black tracking-tighter ${isHighlighted ? 'text-white' : 'text-zinc-100'}`}
                        >
                          {price}
                        </motion.span>
                        <span className="text-base text-zinc-500 font-medium">/mo</span>
                      </div>
                      {billingCycle === 'yearly' && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-1.5 text-xs text-zinc-500 font-medium"
                        >
                          Billed{' '}
                          <span className="text-zinc-400 font-semibold">${price * 12}/yr</span>
                        </motion.div>
                      )}
                      <div className="text-sm mt-5  text-white tracking-tight">
                        Generate up to <span className=' text-pink-500'> {billingCycle === 'yearly' ? plan.thumbnails * 12 : plan.thumbnails} thumbnails </span>

                        <div className="text-xs text-zinc-500 font-semibold uppercase mt-0.5 tracking-wider">
                          {billingCycle === 'yearly' ? 'Per Year' : 'Per Month'}
                        </div>
                      </div>

                    </div>


                    {/* CTA Button */}
                    <button
                      onClick={() => handlePlanButtonClick(plan)}
                      disabled={isLoading || isCurrentPlan || isDowngrade}
                      aria-busy={isLoadingThis}
                      aria-label={isCurrentPlan ? `${plan.name}: current plan` : isDowngrade ? `${plan.name}: contact support to switch` : expiredPlan && userPlan === plan.name ? `Renew ${plan.name}` : isUpgrade ? `Review upgrade to ${plan.name}` : `Choose ${plan.name}`}
                      className={`
                         w-full h-12 sm:h-13 rounded-2xl font-bold text-sm transition-all duration-300
                         flex items-center justify-center gap-2 my-6
                         ${isCurrentPlan || isDowngrade
                          ? 'bg-zinc-800/50 text-gray-500 cursor-default'
                          : plan.btnStyle}
                         ${!isCurrentPlan && !isDowngrade && 'hover:scale-[1.02] active:scale-[0.98]'}
                       `}
                    >
                      {isLoadingThis ? (
                        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          {isCurrentPlan ? (
                            <>Current Plan <Check className="w-4 h-4" /></>
                          ) : isDowngrade ? (
                            <>Downgrade Unavailable</>
                          ) : (
                            <>
                              {expiredPlan && userPlan === plan.name ? `Renew ${plan.name}` : isUpgrade ? 'Upgrade Now' : (isPopular ? 'Start Creating' : 'Get Started')}
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </>
                      )}
                    </button>

                    {isCurrentPlan && <Link href="/settings#billing" className="mb-5 -mt-3 inline-flex min-h-9 items-center justify-center rounded-lg text-xs font-medium text-white/55 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-pink-400">Manage billing</Link>}
                    {isDowngrade && <Link href="/contact" className="mb-5 -mt-3 inline-flex min-h-9 items-center justify-center rounded-lg text-xs font-medium text-white/55 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-pink-400">Contact support to switch plans</Link>}

                    {/* Features List with inline limits */}
                    <div className="space-y-3 flex-1">
                      <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">What's included</p>

                      <TooltipProvider>
                        {ALL_FEATURES.map((feat, i) => {
                          const isIncluded = plan.features.includes(feat);
                          const limit = plan.limits?.[feat];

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
                                  <span className="mr-1">{currentPlanData.credits}</span>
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

                    {/* Top-up note */}
                    <div className="mt-5 text-center">
                      <Link
                        href="/pricing#credit-packs"
                        className="text-xs text-zinc-500 hover:text-zinc-300 bg-white/[0.03] hover:bg-white/[0.06] px-3 py-1.5 rounded-lg inline-block border border-white/[0.04] hover:border-white/[0.1] transition-all duration-200"
                      >
                        💡 Need more credits? Buy here →
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}

        </div>

        {/* ──────────────────────────────────────────────────────
            TRUST BADGES STRIP — honest claims only
        ────────────────────────────────────────────────────── */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm text-zinc-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Trusted by 550K+ Creators</span>
          </div>
          <div className="hidden sm:block w-px h-4 bg-zinc-800" />
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-emerald-500" />
            <span>Cancel anytime</span>
          </div>
          <div className="hidden sm:block w-px h-4 bg-zinc-800" />
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-500" />
            <span>Secure payments via DodoPayments</span>
          </div>
        </div>

        {/* ──────────────────────────────────────────────────────
            SOCIAL PROOF — Single Testimonial
        ────────────────────────────────────────────────────── */}
        <div className="mt-15 max-w-2xl mx-auto">
          <div className="relative border border-white/[0.06] bg-zinc-950/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 text-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-pink-500/[0.04] to-transparent pointer-events-none rounded-3xl" />

            <div className="relative z-10">
              <div className="flex justify-center gap-0.5 mb-5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>

              <p className="text-base md:text-lg text-zinc-200 font-medium italic leading-relaxed mb-6">
                "Switched from outsourcing to NeamX. My CTR jumped from 4.2% to 7.8% in two weeks. I'm saving $400/mo and hours of feedback loops."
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

      <SubscriptionUpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => {
          setIsUpgradeModalOpen(false);
          setSelectedPlan(null);
          setPendingUpgradePlan(null);
          setUpgradePreviewData(null);
        }}
        onConfirm={handleConfirmUpgrade}
        immediateCharge={upgradePreviewData?.immediate_charge}
        newPlanDetails={upgradePreviewData?.new_plan}
        planName={pendingUpgradePlan?.name || "New Plan"}
        gradient={pendingUpgradePlan?.name === 'Pro' ? 'from-purple-400 to-blue-500' : pendingUpgradePlan?.gradient}
      />
    </div>
  );
};

export default PricingPlans;
