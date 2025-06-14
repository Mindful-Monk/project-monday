'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Check, Wand2, X, Zap, Flame, Rocket, Sprout, ArrowRight } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { cashfree } from '@/utils';

interface FeatureItem {
  text: string;
  value: boolean;
}

interface Plan {
  id: string;
  planName: string;
  credits: number;
  price: number;
  description: string;
  features: FeatureItem[];
  isMostPopular?: boolean;
  highlight?: boolean;
  icon?: React.ReactNode;
}

const plansData: Plan[] = [
  {
    id: "prod_1cvErV0CbQbtN8U8IKWDAq",
    planName: 'Starter',
    credits: 20,
    price: 299,
    description: 'Just enough to begin',
    icon: <Sprout className="h-6 w-6 text-emerald-400" />,
    features: [
      { text: '20 credits', value: true },
      { text: 'Generate up to 10 Thumbnails', value: true },
      { text: 'Access to all features', value: true },
    ],
  },
  {
    id: "prod_Ft4WKaxpswNuKvib0qApC",
    planName: 'Basic',
    credits: 48,
    price: 699,
    description: 'Essentials for casual use',
    icon: <Sparkles className="h-6 w-6 text-cyan-400" />,
    features: [
      { text: '48 credits', value: true },
      { text: 'Generate up to 24 Thumbnails', value: true },
      { text: 'Access to all features', value: true },
    ],
  },
  {
    id: "prod_5WNtnHvbBJfYDPc1UqcdFg",
    planName: 'Plus',
    credits: 70,
    price: 999,
    description: 'Perfect for daily creators',
    icon: <Wand2 className="h-6 w-6 text-red-400" />,
    features: [
      { text: '70 credits', value: true },
      { text: 'Generate up to 35 Thumbnails', value: true },
      { text: 'Access to all features', value: true },
    ],
    highlight: true,
    isMostPopular: true,
  },
  {
    id: "prod_2dMAyU00glhtpHLDwlAmzZ",
    planName: 'Pro',
    credits: 118,
    price: 1699,
    description: 'Power for serious work',
    icon: <Zap className="h-6 w-6 text-amber-400" />,
    features: [
      { text: '118 credits', value: true },
      { text: 'Generate up to 59 Thumbnails', value: true },
      { text: 'Access to all features', value: true },
    ],
  },
  {
    id: "prod_4F0pIvUDSRghCTMiLc4fRd",
    planName: 'Elite',
    credits: 180,
    price: 2599,
    description: 'For ambitious content pros',
    icon: <Flame className="h-6 w-6 text-orange-400" />,
    features: [
      { text: '180 credits', value: true },
      { text: 'Generate up to 90 Thumbnails', value: true },
      { text: 'Access to all features', value: true },
    ],
  },
  {
    id: "prod_4NpOzSi8HAhR6lkNntx2HT",
    planName: 'Max',
    credits: 243,
    price: 3499,
    description: 'Maximum credits. No limits.',
    icon: <Rocket className="h-6 w-6 text-rose-400" />,
    features: [
      { text: '244 credits', value: true },
      { text: 'Generate up to 122 Thumbnails', value: true },
      { text: 'Access to all features', value: true },
    ],
  },
];

const CreditsPlansIndia = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const router = useRouter();
  const { data: session, status } = useSession();
  const userAuthenticated = status;
  const userId = session?.user.id;
  const userEmail = session?.user.email;


  async function handlePlanButtonClick(plan: Plan) {
    if (userAuthenticated != 'authenticated') {
      router.push('/login');
      return;
    }

    
    const data = {
      order_amount: plan.price,
      customer_id: session?.user.id,
      customer_phone: '9898989898',
      credits: plan.credits,
    };

    try {
      setIsLoading(true)
      setSelectedPlan(plan.id)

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
      setIsLoading(false)
      setSelectedPlan(null)
    }
  };

  

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <section className="py-8 md:py-16 flex flex-col items-center relative z-10">
        <div className="container mx-auto px-4">

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-white via-purple-200 to-cyan-200 bg-clip-text text-transparent mb-4">
              Buy Extra Credits
            </h1>
            <p className="text-slate-300 text-lg md:text-xl max-w-2xl mx-auto mb-8">
              No monthly commitments, use them when you need them.
            </p>

            {/* Savings Badge */}
            <div className="inline-flex items-center gap-2 backdrop-blur-md bg-white/10 border border-white/20 rounded-full px-6 py-3 shadow-lg">
              <Sparkles className="h-5 w-5 text-cyan-400" />
              <span className="text-white font-medium">
                Save up to <span className="font-bold text-cyan-400">20%</span> on each plan
              </span>
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-7xl mx-auto">
            {plansData.map((plan) => {
              const isCurrentLoading = isLoading && selectedPlan === plan.id;

              return (
                <Card
                  key={plan.id}
                  className={`group relative overflow-hidden transition-all duration-500 hover:scale-105 transform-gpu ${plan.highlight
                      ? 'bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl border-2 border-white/30 shadow-2xl shadow-purple-500/25'
                      : 'bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 hover:border-white/30 shadow-xl'
                    } rounded-2xl`}
                >
                  {/* Glassmorphism overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  {/* Animated border glow */}
                  {plan.highlight && (
                    <div className="absolute inset-0  rounded-2xl blur-sm opacity-75 animate-pulse" style={{ zIndex: -1 }} />
                  )}

                  {plan.isMostPopular && (
                    <div className="absolute top-3 left-1/2 transform -translate-x-1/2 z-20">
                      <Badge className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white px-4 py-2 text-sm font-bold rounded-full shadow-lg backdrop-blur-sm border border-white/20">
                        ⭐ MOST POPULAR
                      </Badge>
                    </div>
                  )}

                  <CardHeader className={`pt-8 pb-6 relative z-10 ${plan.isMostPopular ? 'pt-12' : ''}`}>
                    <div className="flex items-center justify-center gap-3 mb-3">
                      <div className="p-2 rounded-xl bg-white/10 backdrop-blur-sm">
                        {plan.icon}
                      </div>
                      <CardTitle className="text-2xl font-bold text-white">{plan.planName}</CardTitle>
                    </div>
                    <CardDescription className="text-slate-300 text-center text-base">
                      {plan.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-grow px-6 relative z-10">
                    <div className="text-center mb-8">
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-5xl font-extrabold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
                        ₹{plan.price}
                        </span>
                        {/* <span className="text-slate-400 text-lg">rupees</span> */}
                      </div>
                      <p className="text-slate-400 text-sm mt-1">One-time purchase</p>
                    </div>

                    <ul className="space-y-4">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start group/feature">
                          <div className="flex-shrink-0 p-1 rounded-full bg-white/10 backdrop-blur-sm mr-3 mt-0.5">
                            {feature.value ? (
                              <Check className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <X className="h-4 w-4 text-rose-400" />
                            )}
                          </div>
                          <span className={`text-base ${feature.value ? 'text-white' : 'text-slate-500'
                            }`}>
                            {feature.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>

                  <CardFooter className="mt-auto pb-8 pt-6 px-6 relative z-10">
                    <Button
                      className={`w-full text-lg py-4 font-semibold transition-all duration-300 transform hover:scale-105 relative overflow-hidden ${plan.highlight
                          ? 'bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white shadow-xl shadow-purple-500/25 border-0'
                          : 'bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 hover:border-white/50 text-white'
                        } ${isCurrentLoading ? 'opacity-80 cursor-not-allowed hover:scale-100' : ''} rounded-xl`}
                      onClick={() => handlePlanButtonClick(plan)}
                      disabled={isLoading}
                    >
                      {/* Button glow effect */}
                      {plan.highlight && (
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/50 to-cyan-600/50 blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ zIndex: -1 }} />
                      )}

                      <div className="flex items-center justify-center relative z-10">
                        {isCurrentLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-current border-t-transparent mr-3"></div>
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            <span>Buy Now</span>
                            <ArrowRight className="h-5 w-5 ml-2 transition-transform duration-300" />
                          </>
                        )}
                      </div>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-16">
            <div className="backdrop-blur-md bg-white/5 border border-white/20 rounded-2xl p-8 max-w-2xl mx-auto">
              <h3 className="text-2xl font-bold text-white mb-4">Need a custom solution?</h3>
              <p className="text-slate-300 mb-6">
                Contact our team for enterprise pricing and custom integrations tailored to your needs
              </p>
              <a href="mailto:support@neamx.com" >
              <Button className="bg-gradient-to-r from-white/20 to-white/10 hover:from-white/30 hover:to-white/20 backdrop-blur-md border border-white/30 text-white px-8 py-3 rounded-xl">
                Contact Sales
              </Button>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CreditsPlansIndia;
