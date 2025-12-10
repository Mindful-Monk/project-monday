'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, ArrowRight, ShieldCheck, Zap, CheckIcon, X } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { cashfree } from '@/utils';
import { motion } from 'framer-motion';

const CountdownTimer = () => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      // Target: Next Midnight
      const target = new Date(now);
      target.setHours(24, 0, 0, 0);

      const diff = target.getTime() - now.getTime();

      if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

      return {
        days: 0,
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

const CreditsPlansIndia = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const router = useRouter();
  const { data: session, status } = useSession();

  const handlePlanButtonClick = async (plan: any) => {
    if (status !== 'authenticated') {
      router.push('/login');
      return;
    }

    const data = {
      customer_id: session?.user.id,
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
      alert("Failed to process request");
    } finally {
      setIsLoading(false);
      setSelectedPlan(null);
    }
  };

  const plans = [
    {
      id: "prod_Ft4WKaxpswNuKvib0qApC",
      name: 'Basic',
      price: 299,
      credits: 18,
      desc: 'Essentials for casual use',
      gradient: 'from-gray-200 to-gray-400',
      btnColor: 'bg-zinc-800 hover:bg-zinc-700 text-white',
      thumbnails: 9
    },
    {
      id: "prod_5WNtnHvbBJfYDPc1UqcdFg",
      name: 'Plus',
      price: 699,
      credits: 46,
      desc: 'Perfect for daily creators',
      popular: true,
      gradient: 'from-purple-400 to-blue-500',
      btnColor: 'bg-gradient-to-r from-pink-600 to-rose-600 text-white hover:brightness-110 shadow-lg shadow-pink-900/20',
      thumbnails: 23,
    },
    {
      id: "prod_2dMAyU00glhtpHLDwlAmzZ",
      name: 'Pro',
      price: 1499,
      credits: 100,
      desc: 'Power for serious work',
      gradient: 'from-amber-200 to-amber-500',
      btnColor: 'bg-zinc-800 hover:bg-zinc-700 text-white',
      thumbnails: 50,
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
              The biggest price drop in NeamX history. Buy credits once, keep them forever. No subscriptions.
            </p>
          </div>

          {/* Right Timer */}
          <div className="flex-shrink-0">
            <CountdownTimer />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 relative z-10 py-16">
        {/* Header (Minimal) */}
        <div className="text-center mb-16">
          <p className="text-sm font-bold text-pink-500 uppercase tracking-widest mb-3">Pay As You Go</p>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            Buy Credits. <span className="text-zinc-500">No Subscriptions.</span>
          </h2>
        </div>

        {/* The Glass Monoliths */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto items-center">
          {plans.map((plan) => {
            const isPopular = plan.popular;
            const isLoadingThis = isLoading && selectedPlan === plan.id;

            // Generate Fake Original Price (~50% markup)
            const originalPrice = Math.round(plan.price * 1.5);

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
                {/* Popular Glow */}
                {isPopular && (
                  <div className="absolute inset-0 bg-gradient-to-b from-pink-600/10 to-transparent rounded-[32px] pointer-events-none" />
                )}

                {/* Popular Badge */}
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-bold uppercase tracking-widest rounded-full shadow-lg shadow-pink-600/40">
                    Most Popular
                  </div>
                )}

                {/* Content */}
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
                      ₹{originalPrice}
                    </span>

                    <div className="flex items-baseline justify-center gap-1 mb-2">
                      <span className="text-3xl text-zinc-400 font-medium">₹</span>
                      <span className={`text-6xl font-black tracking-tighter ${isPopular ? 'text-white' : 'text-zinc-200'}`}>
                        {plan.price}
                      </span>
                    </div>
                  </div>

                  {/* Credits Display */}
                  <div className="mb-8 py-6 border-y border-white/5">
                    <div className="text-3xl font-bold text-white mb-1">{plan.credits} Credits</div>
                    <div className="text-xs text-zinc-500 uppercase tracking-wide">
                      Upto {plan.thumbnails} Thumbnails
                    </div>
                  </div>

                  {/* Features List (Minimalist) */}
                  <div className="space-y-3 mb-8 text-left pl-4">
                    {['All AI Models', 'Commercial License', 'Priority Support'].map((feat, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm">
                        <div className="mt-0.5 min-w-[16px]">
                          <CheckIcon className={`w-4 h-4 ${isPopular ? 'text-pink-500' : 'text-zinc-400'}`} />
                        </div>
                        <span className="text-zinc-300 flex-1">{feat}</span>
                      </div>
                    ))}
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => handlePlanButtonClick(plan)}
                    disabled={isLoading}
                    className={`
                      w-full h-14 rounded-2xl font-bold text-base transition-all duration-300
                      flex items-center justify-center gap-2
                      ${plan.btnColor}
                      ${!isPopular && 'opacity-80 hover:opacity-100'}
                      hover:scale-[1.02]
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
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Trust */}
        <div className="mt-20 text-center">
          <div className="inline-flex items-center gap-2 text-zinc-500 text-sm">
            <ShieldCheck className="w-4 h-4" />
            <span>Payments secured by Cashfree</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditsPlansIndia;