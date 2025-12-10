'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, ShieldCheck, Check, CheckIcon, X, Info, Zap } from "lucide-react";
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
import SubscriptionUpgradeModal from './SubscriptionUpgradeModal';

const FEATURE_DETAILS: Record<string, string> = {
  "Generate Thumbnail": "Create stunning quality thumbnails from just your video title.",
  "Edit Thumbnail": "Easily modify and make changes to your thumbnails with just your words.",
  "Use Your Face": "Seamlessly use your own face into any thumbnail for a personalized touch.",
  "Private Mode": "Your generated images remain private and are not shown in the community gallery.",
  "Multi-language Support": "Generate text and content in any language you want.",
  "Reference Image Support": "Upload any image, logo, or brand asset to use as a reference in your thumbnails.",
  "AI Keyword Generator": "Get optimized keywords and tags for your video to boost discoverability.",
  "Full Commercial License": "You own 100% of the rights to the thumbnails you generate for commercial use.",
  "Custom Text on Thumbnail": "Add your own specific text to thumbnails with perfect placement and styling.",
  "Preset Thumbnail Styles": "Access our curated library of high-performing thumbnail styles and aesthetics.",
  "Social Media Formats": "Generate thumbnails optimized for Instagram, TikTok, Shorts, and more.",
  "All AI Models Access": "Get unrestricted access to our most powerful and latest AI generation models.",
  "Enhance Thumbnail": "One-click 4K upscaling and enhancement for your thumbnails, correcting lighting, text, and visuals.",
  "Advanced Instructions": "Give specific, detailed instructions to the AI for precise control over the output.",
  "Priority Support": "Get faster response times and dedicated assistance from our support team.",
  "Early Access Features": "Be the first to try out experimental and new features before they launch."
};

const CountdownTimer = () => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();

      // Target: Next Midnight (Rolling 24h urgency)
      const target = new Date(now);
      target.setHours(24, 0, 0, 0);

      // If you want a fixed date like "Dec 11" from the image, we can do that,
      // but "Next Midnight" is better for evergreen urgency.

      const diff = target.getTime() - now.getTime();

      if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

      return {
        days: 0, // Keeping 0 for daily cycle, or we can mock a larger "Event" date
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000)
      };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const TimerBlock = ({ value, label }: { value: number, label: string }) => (
    <div className="flex flex-col items-center justify-center bg-zinc-800/80 backdrop-blur-sm border border-white/10 rounded-2xl w-20 h-20 md:w-24 md:h-24">
      <span className="text-3xl md:text-4xl font-bold text-white tabular-nums tracking-tight">
        {value < 10 ? `0${value}` : value}
      </span>
      <span className="text-[10px] md:text-xs font-medium text-zinc-500 uppercase tracking-wider mt-1">
        {label}
      </span>
    </div>
  );

  return (
    <div className="flex items-center gap-3 md:gap-4">
      <TimerBlock value={timeLeft.days} label="Days" />
      <TimerBlock value={timeLeft.hours} label="Hours" />
      <TimerBlock value={timeLeft.minutes} label="Mins" />
      <TimerBlock value={timeLeft.seconds} label="Secs" />
    </div>
  );
}

const PricingPlans = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  // 1. New State for Billing Cycle
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');

  // Upgrade Modal State
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [upgradePreviewData, setUpgradePreviewData] = useState<any>(null);
  const [pendingUpgradePlan, setPendingUpgradePlan] = useState<any>(null);

  const router = useRouter();
  const { status, data: session } = useSession();

  const handlePlanButtonClick = async (plan: any) => {
    if (status !== "authenticated") {
      router.push('/login');
      return;
    }

    // 2. Dynamic ID Selection based on cycle
    const productId = billingCycle === 'monthly' ? plan.monthly.id : plan.yearly.id;

    try {
      setIsLoading(true);
      setSelectedPlan(plan.id);

      const planLevels: Record<string, number> = { "Basic": 1, "Plus": 2, "Pro": 3 };
      const user = session?.user as any; // Cast session.user to any to access custom properties
      const currentLevel = planLevels[user?.subscriptionPlan || ""] || 0;
      const targetLevel = planLevels[plan.name] || 0;

      const isDowngrade = currentLevel > 0 && targetLevel < currentLevel;
      if (isDowngrade) {
        alert("Please contact support to downgrade your plan.");
        return;
      }

      if (currentLevel > 0 && targetLevel > currentLevel) {
        // Upgrade Flow - Fetch Preview
        const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/upgradeSubscription`, {
          productId: productId,
          userId: session?.user.id,
          userEmail: session?.user.email,
          action: 'preview' // Indicate we want a preview
        });

        // console.log("This is client:", response.data.data)

        if (response.data.success && response.data.data) {
          setPendingUpgradePlan(plan);
          setUpgradePreviewData(response.data.data);
          setIsUpgradeModalOpen(true);
        } else {
          alert(response.data.message || "Failed to load upgrade options.");
        }

      } else {
        // New Subscription Flow
        const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/subscriptionDodopayments`, {
          productId: productId,
          userId: session?.user.id,
          userEmail: session?.user.email,
        });
        window.location.href = response.data.data;
      }

    } catch (error: any) {
      console.error("Plan action error:", error);
      alert(error.response?.data?.message || "Failed to process request");
    } finally {
      setIsLoading(false);
      if (!isUpgradeModalOpen) {
        setSelectedPlan(null);
      }
    }
  };

  const handleConfirmUpgrade = async () => {
    if (!pendingUpgradePlan || !upgradePreviewData) return;

    const productId = billingCycle === 'monthly' ? pendingUpgradePlan.monthly.id : pendingUpgradePlan.yearly.id;

    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/upgradeSubscription`, {
        productId: productId,
        userId: session?.user.id,
        userEmail: session?.user.email,
        action: 'upgrade' // key to execute
      });

      if (response.data.success) {
        setIsUpgradeModalOpen(false);
        alert("Subscription upgraded successfully! It may take a moment to reflect.");
        window.location.reload();
      } else {
        alert(response.data.message || "Upgrade failed.");
      }
    } catch (error: any) {
      console.error("Upgrade confirmation error:", error);
      alert(error.response?.data?.message || "Failed to confirm upgrade.");
    }
  };

  const allFeatures = [
    'Generate Thumbnail',
    'Edit Thumbnail',
    'Use Your Face',
    'Private Mode',
    'Multi-language Support',
    "Reference Image Support",
    "AI Keyword Generator",
    'Full Commercial License',
    'Custom Text on Thumbnail',
    'Preset Thumbnail Styles',
    "Social Media Formats",
    'All AI Models Access',
    'Enhance Thumbnail',
    'Advanced Instructions',
    'Priority Support',
    'Early Access Features'
  ];

  // 3. Updated Data Structure for Subscriptions
  const plans = [
    {
      id: "basic",
      name: 'Basic',
      // Monthly Data
      monthly: {
        price: 9,
        id: "pdt_29gaEK10xqxVdT4jPDPJY",
        credits: 20,
      },
      // Yearly Data
      yearly: {
        price: 7,
        id: "pdt_d8QqZSJZlqMBI8Yz4s72E",
        credits: 240, // Bonus for yearly
      },
      thumbnails: 20,
      features: allFeatures.slice(0, 8),
      desc: 'For hobbyists.',
      gradient: 'from-gray-200 to-gray-400',
      btnColor: 'bg-zinc-800 hover:bg-zinc-700 text-white',
    },
    {
      id: "plus",
      name: 'Plus',
      popular: true,
      // Monthly Data
      monthly: {
        price: 29,
        id: "pdt_jC8Dlk43ygEva1ZEy6Rjx",
        credits: 70,
      },
      thumbnails: 70,
      // Yearly Data
      yearly: {
        price: 24,
        id: "pdt_H5JH9GRMVLL7bJJUlT894",
        credits: 840, // Bonus for yearly
      },
      features: allFeatures.slice(0, 13),
      desc: 'For serious creators.',
      gradient: 'from-purple-400 to-blue-500',
      btnColor: 'bg-gradient-to-r from-pink-600 to-rose-600 text-white hover:brightness-110 shadow-lg shadow-pink-900/20',
    },
    {
      id: "pro",
      name: 'Pro',
      // Monthly Data
      monthly: {
        price: 89,
        id: "pdt_Oeircq7YmGIC1FjGlOjuM",
        credits: 220,
      },
      thumbnails: 220,
      // Yearly Data
      yearly: {
        price: 74,
        id: "pdt_RQFlsEURFBhr8XBqfIydH",
        credits: 2640, // Bonus for yearly
      },
      features: allFeatures,
      desc: 'Agency scale.',
      gradient: 'from-amber-200 to-amber-500',
      btnColor: 'bg-zinc-800 hover:bg-zinc-700 text-white',
    },
  ];

  return (
    <div className="relative overflow-hidden text-white font-sans">

      {/* 1. HERO BANNER - High Urgency */}
      <div className="relative w-full bg-black py-16 px-4 overflow-hidden border-b border-white/5">
        {/* Banner Background Effects */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-600/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-900/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="container mx-auto max-w-6xl relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
          {/* Left Text */}
          <div className="text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-6">
              <span className="px-3 py-1 bg-gradient-to-r from-pink-600 to-rose-600 rounded-full text-[10px] font-bold uppercase tracking-widest text-white shadow-lg shadow-pink-900/40">
                <span className="flex items-center gap-1"><Zap className="w-3 h-3 fill-current" /> Last Chance</span>
              </span>
              <span className="px-3 py-1 bg-white/10 border border-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest text-zinc-300">
                Limited Offer
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-4">
              NeamX Holiday Sale <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500">
                50% OFF
              </span> Access
            </h1>
            <p className="text-zinc-400 text-sm md:text-base max-w-xl mx-auto md:mx-0">
              The biggest price drop in NeamX history. Get access to most powerful AI thumbnail generator today.
            </p>
          </div>

          {/* Right Timer */}
          <div className="flex-shrink-0">
            <CountdownTimer />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 relative z-10 py-16">

        {/* Pricing Header (Reduced since we have a hero banner) */}
        <div className="text-center mb-12">
          <p className="text-sm font-bold text-pink-500 uppercase tracking-widest mb-3">Pick Your Plan</p>
          <h2 className="text-3xl md:text-5xl font-bold mb-8">
            Scale your creativity with <br /> higher limits.
          </h2>

          {/* 4. Billing Toggle Switch */}
          <div className="flex justify-center items-center gap-4">
            <div className="relative">
              <div className="relative p-1 bg-zinc-900 border border-white/10 rounded-full flex items-center">
                {/* Sliding Background */}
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
                  className={`relative z-10 px-6 py-2 text-sm font-medium transition-colors ${billingCycle === 'monthly' ? 'text-white' : 'text-gray-500'}`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('yearly')}
                  className={`relative z-10 px-6 py-2 text-sm font-medium transition-colors ${billingCycle === 'yearly' ? 'text-white' : 'text-gray-500'}`}
                >
                  Yearly
                </button>
              </div>

              {/* Discount Badge */}
              <motion.div
                animate={{
                  opacity: billingCycle === 'yearly' ? 1 : 0.5,
                  scale: billingCycle === 'yearly' ? 1 : 0.9,
                  filter: billingCycle === 'yearly' ? 'grayscale(0%)' : 'grayscale(100%) brightness(70%)'
                }}
                className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-green-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-lg shadow-green-900/20 whitespace-nowrap"
              >
                Save 50%
              </motion.div>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto items-center">

          {plans.map((plan) => {
            const isPopular = plan.popular;
            const isLoadingThis = isLoading && selectedPlan === plan.id;

            // 5. Calculate Price based on Cycle
            const currentPlanData = billingCycle === 'monthly' ? plan.monthly : plan.yearly;
            const price = currentPlanData.price;

            // Generate Fake Original Price (e.g., ~50% more to show a 33% discount)
            const originalPrice = Math.round(price * 2);

            // 6. Determine Plan Status
            const user = session?.user as any;
            const userPlan = user?.subscriptionPlan;
            const planLevels: Record<string, number> = { "Basic": 1, "Plus": 2, "Pro": 3 };
            const currentLevel = planLevels[userPlan] || 0;
            const targetLevel = planLevels[plan.name] || 0;
            const isCurrentPlan = userPlan === plan.name;
            const isUpgrade = currentLevel > 0 && targetLevel > currentLevel;
            const isDowngrade = currentLevel > 0 && targetLevel < currentLevel;

            return (
              <div
                key={plan.id}
                className={`
                  relative p-8 rounded-[32px] transition-all duration-300 group
                  ${isPopular
                    ? 'bg-zinc-900/80 backdrop-blur-xl border border-pink-500/50 scale-105 shadow-2xl shadow-pink-900/20 z-10'
                    : 'bg-zinc-950 border border-white/5 hover:bg-zinc-900 hover:border-white/10'
                  }
                `}
              >
                {isPopular && (
                  <div className="absolute inset-0 bg-gradient-to-b from-pink-600/10 to-transparent rounded-[32px] pointer-events-none" />
                )}

                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-bold uppercase tracking-widest rounded-full shadow-lg shadow-pink-600/40">
                    Most Popular
                  </div>
                )}

                <div className="relative text-center">
                  <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                  <p className="text-zinc-500 text-sm mb-6">{plan.desc}</p>

                  {/* Pricing Display */}
                  <div className="flex flex-col items-center justify-center mb-6">
                    {/* Urgency Pill */}
                    {isPopular && (
                      <span className="mb-2 text-[10px] font-bold uppercase tracking-wide text-pink-400 bg-pink-500/10 border border-pink-500/20 px-2 py-0.5 rounded">
                        Limited Offer
                      </span>
                    )}

                    {/* Strikethrough Price */}
                    <span className="text-xl text-zinc-600 line-through decoration-pink-500/80 decoration-1 font-bold mb-1">
                      ${originalPrice}/mo
                    </span>

                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl text-zinc-400 font-medium">$</span>
                      <motion.span
                        key={price}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`text-6xl font-black tracking-tighter ${isPopular ? 'text-white' : 'text-zinc-200'}`}
                      >
                        {price}
                      </motion.span>
                      <span className="text-lg text-zinc-500 font-medium">/mo</span>
                    </div>
                  </div>

                  {/* Billing Detail */}
                  <div className="h-6 mb-8 flex items-center justify-center">
                    <span className="text-xs font-medium text-zinc-500 bg-zinc-900 px-3 py-1 rounded-full border border-white/5">
                      {billingCycle === 'yearly' ? `Billed $${price * 12} yearly` : 'Billed monthly'}
                    </span>
                  </div>

                  {/* Features */}
                  <div className="mb-8 py-6 border-y border-white/5">
                    <div className="text-3xl font-bold text-white mb-1">{currentPlanData.credits} Credits</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide">
                      {billingCycle === 'yearly' ? `per year` : 'per month'}

                    </div>
                    <div className="text-xs mt-3 text-gray-500 uppercase tracking-wide">
                      {billingCycle === 'yearly' ? `upto ${plan.thumbnails * 12} Thumbnails` : `upto ${plan.thumbnails} Thumbnails`}
                    </div>
                  </div>

                  <div className="space-y-3 mb-8 text-left pl-4">
                    {allFeatures.map((feat, i) => {
                      const isIncluded = plan.features.includes(feat);
                      return (
                        <div key={i} className={`flex items-start gap-3 text-sm group/feature ${isIncluded ? 'text-gray-400' : 'text-gray-600'}`}>
                          <div className="mt-0.5 min-w-[16px]">
                            {isIncluded ? (
                              <CheckIcon className={`w-4 h-4 ${isPopular ? 'text-pink-500' : 'text-zinc-400'}`} />
                            ) : (
                              <X className="w-4 h-4 text-zinc-800" />
                            )}
                          </div>
                          <span className={`${isIncluded ? 'text-zinc-300' : 'line-through text-zinc-700'} flex-1`}>{feat}</span>

                          {/* Info Tooltip */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="cursor-help opacity-40 hover:opacity-100 transition-opacity">
                                <Info className="w-4 h-4 text-gray-500" />
                              </div>
                            </TooltipTrigger>
                            <TooltipContent
                              side="right"
                              className="bg-zinc-900 border-white/10 text-gray-300 text-xs max-w-[200px]"
                            >
                              <p>{FEATURE_DETAILS[feat]}</p>
                            </TooltipContent>
                          </Tooltip>

                        </div>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handlePlanButtonClick(plan)}
                    disabled={isLoading || isCurrentPlan || isDowngrade}
                    className={`
                       w-full h-14 rounded-2xl font-bold text-base transition-all duration-300
                       flex items-center justify-center gap-2
                       ${isCurrentPlan || isDowngrade
                        ? 'bg-zinc-800/50 text-gray-400 cursor-default'
                        : plan.btnColor}
                       ${!isPopular && !isCurrentPlan && !isDowngrade && 'opacity-80 hover:opacity-100'}
                       ${!isCurrentPlan && !isDowngrade && 'hover:scale-[1.02]'}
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
                            {isUpgrade ? 'Upgrade' : 'Subscribe'}
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </>
                    )}
                  </button>
                </div>

              </div>
            );
          })}

        </div>

        <div className="mt-20 text-center">
          <div className="inline-flex items-center gap-2 text-gray-500 text-sm">
            <ShieldCheck className="w-4 h-4" />
            <span>Cancel anytime. No questions asked.</span>
          </div>
        </div>

      </div>

      <SubscriptionUpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => {
          setIsUpgradeModalOpen(false);
          setSelectedPlan(null);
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
