'use client';

import { useState } from 'react';
import { ArrowRight, ShieldCheck, Check, Lock } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import axios from 'axios';

const CreditPlans = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const router = useRouter();
  const { status, data: session } = useSession();

  const user = session?.user as any;
  const isSubscriber = user?.subscriptionStatus === 'active';

  const handlePlanButtonClick = async (planId: string) => {
    if (status !== "authenticated") {
      router.push('/login');
      return;
    }

    if (!isSubscriber) {
      alert("You need an active subscription to purchase extra credits.");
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
        userId: session?.user.id,
        userEmail: session?.user.email,
      });

      window.location.href = response.data.data;
    } catch (error) {
      alert("Failed to process request");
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
      credits: 10,
      thumbnails: 10,
      desc: 'Just enough to begin',
    },
    {
      id: "pdt_DFN298osBMM2oMGyXBDXq",
      name: 'Basic',
      price: 10,
      credits: 25,
      thumbnails: 25,
      desc: 'Just enough to begin',
      savings: 'Save 20%',
    },
    {
      id: "pdt_G4UijxWRs5wgUT0IjucdW",
      name: 'Plus',
      price: 15,
      credits: 40,
      thumbnails: 40,
      desc: 'Best value for YouTubers.',
      savings: 'Save 25%',
    },
    {
      id: "pdt_zp4eoauiLFpgLvSzHHPSf",
      name: 'Standard',
      price: 30,
      credits: 90,
      thumbnails: 90,
      desc: 'Just enough to begin',
      savings: 'Save 33%',
    },
    {
      id: "pdt_QOYZeqkult7DNlBjRTKs2",
      name: 'Pro',
      price: 50,
      credits: 160,
      thumbnails: 160,
      desc: 'Agency powerhouse.',
      savings: 'Save 38%',
    },
    {
      id: "pdt_E4KnSMHV4IsXic8CEH8pY",
      name: 'Max',
      price: 100,
      credits: 340,
      thumbnails: 340,
      desc: 'Just enough to begin',
      savings: 'Save 41%',
    },
  ];


  return (
    <div className="relative overflow-hidden text-white font-sans py-16 md:py-24">

      {/* Background Ambience */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">

        {/* Header */}
        <div className="text-center mb-16 md:mb-24">
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter mb-6">
            Buy Extra Credits
            {/* <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">No Subscriptions.</span> */}
          </h2>
          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
            {/* Pay once, use anytime. No monthly commitments. Your credits never expire. */}
            Buy extra credits to boost your account.
          </p>
        </div>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-center">
          {plans.map((plan: any, idx) => {
            const isLoadingThis = isLoading && selectedPlan === plan.id;

            return (
              <div
                key={idx}
                className={`
                  relative p-8 rounded-[32px] transition-all duration-300 group flex flex-col h-full
                  bg-zinc-900/40 border border-white/5 hover:bg-zinc-900/60 hover:border-white/10
                  hover:scale-[1.02]
                `}
              >

                {/* Savings Badge */}
                {plan.savings && (
                  <div className="absolute top-0 right-0 bg-white/10 text-emerald-400 text-xs font-bold px-4 py-1.5 rounded-bl-[20px] rounded-tr-[30px] border-l border-b border-white/5">
                    {plan.savings}
                  </div>
                )}

                {/* Card Content */}
                <div className="relative text-center flex-1 flex flex-col pt-4">

                  {/* Price */}
                  <div className="flex items-baseline justify-center gap-1 mb-2">
                    <span className="text-2xl text-gray-500">$</span>
                    <span className="text-6xl md:text-7xl font-bold tracking-tighter text-white">
                      {plan.price}
                    </span>
                  </div>

                  <p className="text-gray-500 text-sm mb-8">One Time Payment</p>

                  {/* Credits Box */}
                  <div className="mb-8 py-6 border-y border-white/5 bg-white/5 rounded-2xl">
                    <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400 mb-1">{plan.credits} Credits</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                      Up to {plan.thumbnails} thumbnails
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => handlePlanButtonClick(plan.id)}
                    disabled={isLoading}
                    className={`
                      w-full h-12 rounded-xl font-bold text-base transition-all duration-300
                      flex items-center justify-center gap-2 mt-auto
                      ${!isSubscriber ? 'bg-zinc-800/50 text-gray-400 cursor-not-allowed hover:bg-zinc-800/50' : 'bg-zinc-800 hover:bg-zinc-100 hover:text-black text-white'}
                    `}
                  >
                    {isLoadingThis ? (
                      <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        {!isSubscriber && <Lock className="w-4 h-4" />}
                        {isSubscriber ? 'Get Credits' : 'Subscription Required'}
                        {isSubscriber && <ArrowRight className="w-4 h-4" />}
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
          <div className="inline-flex items-center gap-2 text-gray-500 text-sm bg-white/5 px-4 py-2 rounded-full border border-white/5">
            <ShieldCheck className="w-4 h-4 text-green-500" />
            <span>Payments secured by Dodopayments</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CreditPlans;