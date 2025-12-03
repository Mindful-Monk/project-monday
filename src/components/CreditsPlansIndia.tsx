'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { cashfree } from '@/utils';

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
      btnColor: 'bg-white text-black hover:bg-gray-200',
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
    <div className="relative overflow-hidden text-white font-sans py-24">
      {/* Background Ambience */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-24">
          <h2 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6">
            Buy Credits. <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">No Subscriptions.</span>
          </h2>
          <p className="text-xl text-gray-400">Pay once, use anytime. No monthly commitments.</p>
        </div>

        {/* The Glass Monoliths */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto items-center">
          {plans.map((plan) => {
            const isPopular = plan.popular;
            const isLoadingThis = isLoading && selectedPlan === plan.id;

            return (
              <div
                key={plan.id}
                className={`
                  relative p-8 rounded-[32px] transition-all duration-300 group
                  ${isPopular
                    ? 'bg-zinc-900/80 backdrop-blur-xl border border-white/10 scale-105 shadow-2xl shadow-purple-900/20 z-10'
                    : 'bg-transparent border border-white/5 hover:bg-white/5 hover:border-white/10'
                  }
                `}
              >
                {/* Popular Glow */}
                {isPopular && (
                  <div className="absolute inset-0 bg-gradient-to-b from-purple-500/10 to-transparent rounded-[32px] pointer-events-none" />
                )}

                {/* Popular Badge */}
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-[#8B5CF6] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-lg shadow-purple-500/40">
                    Most Popular
                  </div>
                )}

                {/* Content */}
                <div className="relative text-center">
                  <h3 className="text-lg font-medium text-gray-400 mb-2">{plan.name}</h3>

                  {/* Massive Price */}
                  <div className="flex items-baseline justify-center gap-1 mb-2">
                    <span className="text-2xl text-gray-500">₹</span>
                    <span className={`text-7xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b ${plan.gradient}`}>
                      {plan.price}
                    </span>
                  </div>

                  <p className="text-gray-500 text-sm mb-8">{plan.desc}</p>

                  {/* Credits Display */}
                  <div className="mb-8 py-4 border-y border-white/5">
                    <div className="text-3xl font-bold text-white mb-1">{plan.credits} Credits</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide">
                      Upto {plan.thumbnails} Thumbnails
                    </div>
                  </div>

                  {/* Features List (Minimalist) */}
                  <div className="space-y-3 mb-8 text-left pl-4">
                    {['All AI Models', 'Commercial License', 'Priority Support'].map((feat, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm text-gray-400">
                        <div className={`w-1.5 h-1.5 rounded-full ${isPopular ? 'bg-purple-500' : 'bg-gray-600'}`} />
                        {feat}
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
          <div className="inline-flex items-center gap-2 text-gray-500 text-sm">
            <ShieldCheck className="w-4 h-4" />
            <span>Payments secured by Cashfree</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditsPlansIndia;