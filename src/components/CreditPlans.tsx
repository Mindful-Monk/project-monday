'use client';

import { useState } from 'react';
import { ArrowRight, ShieldCheck, Lock } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { useToast } from '@/context/ToastContext';
import { motion } from 'framer-motion';

const CreditPlans = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const router = useRouter();
  const { status, data: session } = useSession();
  const toast = useToast();

  const user = session?.user;
  const isSubscriber = user?.subscriptionStatus === 'active';

  const handlePlanButtonClick = async (planId: string) => {
    if (status !== "authenticated") {
      router.push('/login');
      return;
    }

    if (!isSubscriber) {
      toast.showWarning("You need an active subscription to purchase extra credits.");
      const pricingSection = document.getElementById('pricing-plans');
      if (pricingSection) {
        pricingSection.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    try {
      setIsLoading(true);
      setSelectedPlan(planId);

      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/dodopayments`, {
        productId: planId,
        userId: session?.user?.id,
        userEmail: session?.user?.email,
      });

      window.location.href = response.data.data;
    } catch (error) {
      toast.showError("Failed to process payment request");
    } finally {
      setIsLoading(false);
      setSelectedPlan(null);
    }
  };

  /* 
     Base Price Calculation:
     $5 / 10 credits = $0.50 per credit
  */
  const plans = [
    {
      id: "pdt_T7aka1lSsnl94HjzUY3bR",
      name: 'Starter',
      price: 5,
      credits: 30,
      thumbnails: 30,
      desc: 'Quick top-up',
      perCredit: '$0.50',
    },
    {
      id: "pdt_DFN298osBMM2oMGyXBDXq",
      name: 'Basic',
      price: 10,
      credits: 70,
      thumbnails: 70,
      desc: 'Small boost',
      savings: 'Save 20%',
      perCredit: '$0.40',
    },
    {
      id: "pdt_G4UijxWRs5wgUT0IjucdW",
      name: 'Plus',
      price: 15,
      credits: 110,
      thumbnails: 110,
      desc: 'Best value',
      savings: 'Save 25%',
      perCredit: '$0.38',
      popular: true,
    },
    {
      id: "pdt_zp4eoauiLFpgLvSzHHPSf",
      name: 'Standard',
      price: 30,
      credits: 230,
      thumbnails: 230,
      desc: 'Power pack',
      savings: 'Save 33%',
      perCredit: '$0.33',
    },
    {
      id: "pdt_QOYZeqkult7DNlBjRTKs2",
      name: 'Pro',
      price: 50,
      credits: 390,
      thumbnails: 390,
      desc: 'Agency grade',
      savings: 'Save 38%',
      perCredit: '$0.31',
    },
    {
      id: "pdt_E4KnSMHV4IsXic8CEH8pY",
      name: 'Max',
      price: 100,
      credits: 800,
      thumbnails: 800,
      desc: 'Maximum value',
      savings: 'Save 41%',
      perCredit: '$0.29',
    },
  ];


  return (
    <div className="relative overflow-hidden text-white font-sans pt-20">

      {/* Background Ambience */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-purple-900/10 blur-[150px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">

        {/* Header */}
        <div className="text-center mb-8">
          {/* <p className="text-sm font-bold text-pink-500 uppercase tracking-widest mb-3">Top Up Anytime</p> */}
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Buy Extra Credits
          </h2>
          <p className="text-sm md:text-lg text-zinc-500 max-w-xl mx-auto">
            Need more thumbnails? Purchase additional credits to boost your account. Available for active subscribers.
          </p>
        </div>

        {/* Credit Plans Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 max-w-5xl mx-auto">
          {plans.map((plan: any, idx) => {
            const isLoadingThis = isLoading && selectedPlan === plan.id;
            const isPopular = plan.popular;

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className={`
                  relative rounded-2xl transition-all duration-300 group
                  ${isPopular
                    ? 'ring-1 ring-pink-500/30 bg-zinc-900/70 shadow-lg shadow-pink-900/10'
                    : 'bg-zinc-950 border border-white/[0.06] hover:border-white/[0.12] hover:bg-zinc-900/60'
                  }
                `}
              >
                {/* Popular glow */}
                {isPopular && (
                  <div className="absolute inset-0 bg-linear-to-b from-pink-600/[0.05] to-transparent rounded-2xl pointer-events-none" />
                )}

                {/* Savings Badge */}
                {plan.savings && (
                  <div className={`absolute top-0 right-0 text-[10px] font-bold px-3 py-1 rounded-bl-xl rounded-tr-2xl border-l border-b border-white/[0.06] ${isPopular
                    ? 'bg-pink-500/15 text-pink-400'
                    : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                    {plan.savings}
                  </div>
                )}

                <div className="relative p-6 text-center">
                  {/* Plan name */}
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">{plan.name}</p>

                  {/* Price */}
                  <div className="flex items-baseline justify-center gap-0.5 mb-1">
                    <span className="text-xl text-zinc-500">$</span>
                    <span className="text-5xl font-bold tracking-tighter text-white">
                      {plan.price}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-600 mb-5">One-time payment</p>

                  {/* Credits */}
                  <div className="py-4 border-y border-white/[0.04] mb-5">
                    <div className="text-2xl font-bold text-white mb-0.5">{plan.credits} Credits</div>
                    <div className="text-[11px] text-zinc-500  tracking-wide">
                      up to {plan.thumbnails} thumbnails
                    </div>
                    {/* <div className="text-[10px] text-zinc-600 mt-1">
                      {plan.perCredit}/credit
                    </div> */}
                  </div>

                  {/* Button */}
                  <button
                    onClick={() => handlePlanButtonClick(plan.id)}
                    disabled={isLoading}
                    className={`
                      w-full h-11 rounded-xl font-bold text-sm transition-all duration-300
                      flex items-center justify-center gap-2
                      ${!isSubscriber
                        ? 'bg-zinc-800/40 text-zinc-600 cursor-not-allowed'
                        : isPopular
                          ? 'bg-linear-to-r from-pink-600 to-rose-600 text-white hover:brightness-110 shadow-md shadow-pink-900/20 hover:scale-[1.02] active:scale-[0.98]'
                          : 'bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/[0.06] hover:border-white/[0.12] hover:scale-[1.02] active:scale-[0.98]'
                      }
                    `}
                  >
                    {isLoadingThis ? (
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        {!isSubscriber && <Lock className="w-3.5 h-3.5" />}
                        {isSubscriber ? 'Get Credits' : 'Subscription Required'}
                        {isSubscriber && <ArrowRight className="w-3.5 h-3.5" />}
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CreditPlans;