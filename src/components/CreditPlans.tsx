'use client';

import { useState, useEffect } from 'react';
import { Check, Zap, Sparkles, Crown, Star, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import axios from 'axios';

interface Plan {
  id: string;
  planName: string;
  price: number;
  credits: number;
  extra: number;
  totalCredits: number;
  isMostPopular?: boolean;
  buttonVariant?: 'default' | 'outline';
  highlight?: boolean;
  actionLink?: string;
  icon?: React.ReactNode;
  features?: string[];
}

const CreditPlans = () => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const userAuthenticated = status;
  
  // Timer logic
  const initialExpiryDate = new Date('2025-06-06T08:38:59').getTime();
  const [expiryDate, setExpiryDate] = useState(initialExpiryDate);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = expiryDate - now;

      if (distance <= 0) {
        // Extend expiry date by 1 day
        const newExpiryDate = expiryDate + 24 * 60 * 60 * 1000;
        setExpiryDate(newExpiryDate);
        localStorage.setItem('offerExpired', 'false');
      } else {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiryDate]);

  const handlePlanButtonClick = async (plan: Plan) => {
    if (userAuthenticated !== 'authenticated') {
      router.push('/login');
      return;
    }
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/creemio`, {
        planId: plan.id,
        userId: session?.user.id,
        userEmail: session?.user.email,
        credits: plan.totalCredits,
      });
      window.open(response.data.checkoutUrl.checkout_url, '_blank');
    } catch (error) {
      console.error(error);
      alert('Failed to buy product');
    }
  };

  const isOfferActive = timeLeft !== '';

  const plansData: Plan[] = [
    {
      id: 'prod_6HWxbatB5tAWGYMa2pSHNK',
      planName: 'Starter',
      price: 5,
      credits: 17,
      extra: 0,
      totalCredits: 17,
      icon: <Sparkles className="h-6 w-6 text-blue-400" />,
      buttonVariant: 'outline',
      features: ['Perfect for testing', 'Basic support', 'Commercial use'],
      actionLink: '/contact/enterprise',
    },
    {
      id: 'prod_1cvErV0CbQbtN8U8IKWDAq',
      planName: 'Growth',
      price: 9,
      credits: 37,
      extra: 3,
      totalCredits: 40,
      icon: <Zap className="h-6 w-6 text-green-400" />,
      buttonVariant: 'outline',
      features: ['Great for small projects', 'Email support', 'Bonus credits'],
      actionLink: '/contact/enterprise',
    },
    {
      id: 'prod_Ft4WKaxpswNuKvib0qApC',
      planName: 'Professional',
      price: 29,
      credits: 120,
      extra: 6,
      totalCredits: 126,
      icon: <Crown className="h-6 w-6 text-purple-400" />,
      buttonVariant: 'outline',
      features: ['Ideal for professionals', 'Priority support', 'Extra bonus credits'],
      actionLink: '/contact/enterprise',
    },
    {
      id: 'prod_5WNtnHvbBJfYDPc1UqcdFg',
      planName: 'Enterprise',
      price: 49,
      credits: 200,
      extra: 10,
      totalCredits: 210,
      isMostPopular: true,
      buttonVariant: 'default',
      highlight: true,
      icon: <Star className="h-6 w-6 text-yellow-400" />,
      features: ['Best value for agencies', '24/7 Priority support', 'Maximum bonus credits'],
      actionLink: '/contact/enterprise',
    },
  ];

  return (
    <section className="py-1 md:py-1 mb-10 flex flex-col items-center mt-10 relative">
      {/* Limited Time Offer Banner */}
      {/* {isOfferActive && (
        <div className="mb-8 w-full max-w-4xl mx-auto">
          <div className="relative overflow-hidden bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 text-white rounded-2xl p-4 shadow-2xl">
            <div className="absolute inset-0 bg-black/10 backdrop-blur-sm"></div>
            <div className="relative z-10 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Clock className="h-5 w-5 animate-pulse" />
                <span className="font-bold text-lg">LIMITED TIME OFFER</span>
              </div>
              <p className="text-2xl font-extrabold mb-1">🔥 50% OFF ALL CREDITS!</p>
              <div className="flex items-center justify-center gap-2 text-lg font-semibold">
                <span>Ends in:</span>
                <div className="bg-black/20 px-3 py-1 rounded-lg font-mono">
                  {timeLeft}
                </div>
              </div>
            </div>
            <div className="absolute inset-0 opacity-30">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
            </div>
          </div>
        </div>
      )} */}

      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Buy Extra Credits
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Get credits to power your projects. No monthly commitments, use them when you need them.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8 items-stretch w-full max-w-7xl mx-auto justify-center">
          {plansData.map((plan) => {
            const originalPrice = (plan.price * 2).toFixed(0);
            return (
              <Card
                key={plan.id}
                className={`flex flex-col w-full max-w-md mx-auto transition-all duration-300 hover:scale-105 ${
                  plan.highlight 
                    ? 'bg-gradient-to-br from-slate-800 to-slate-900 relative border-2 border-blue-500 shadow-2xl shadow-blue-500/20' 
                    : 'bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 hover:border-slate-600'
                } text-white rounded-xl overflow-hidden relative group`}
              >
                {/* Animated background gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${
                  plan.highlight 
                    ? 'from-blue-600/10 via-purple-600/5 to-transparent' 
                    : 'from-slate-800/50 to-transparent'
                } opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                
                {plan.isMostPopular && (
                  <div className="absolute top-3 left-1/2 transform -translate-x-1/2 z-10">
                    <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-1 text-xs font-semibold rounded-full shadow-lg animate-pulse">
                      ⭐ MOST POPULAR
                    </Badge>
                  </div>
                )}

                <CardHeader className={`pt-8 pb-4 relative z-10 ${plan.isMostPopular ? 'pt-10' : ''}`}>
                  <div className="flex items-center justify-center gap-3 mb-2">
                    {plan.icon}
                    <CardTitle className="text-2xl font-bold text-center">{plan.planName}</CardTitle>
                  </div>
                  
                  {/* Price Section */}
                  <div className="text-center mb-4">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      {isOfferActive && (
                        <span className="text-2xl line-through text-slate-400 decoration-red-500">
                          ${originalPrice}
                        </span>
                      )}
                      <span className="text-4xl sm:text-5xl font-extrabold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                        ${plan.price}
                      </span>
                    </div>
                    {isOfferActive && (
                      <Badge className="bg-red-600 text-white text-xs px-2 py-1 rounded-full">
                        50% OFF
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex-grow px-6 relative z-10">
                  {/* Credits Section */}
                  <div className="text-center mb-6 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <div className="text-3xl font-bold text-blue-400 mb-1">
                      {plan.credits}
                      {plan.extra > 0 && (
                        <span className="text-lg text-green-400 ml-2">
                          +{plan.extra} Extra
                        </span>
                      )}
                    </div>
                    <div className="text-slate-300 text-sm">
                      Total: {plan.totalCredits} Credits
                    </div>
                  </div>
                  
                  {/* Features */}
                  {plan.features && (
                    <ul className="space-y-2 mb-4">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center group/feature">
                          <Check className="h-4 w-4 text-green-400 mr-2 flex-shrink-0 group-hover/feature:scale-110 transition-transform" />
                          <span className="text-sm text-slate-200">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>

                <CardFooter className="mt-auto pb-8 pt-6 px-6 relative z-10">
                  <Button
                    className={`w-full hover:cursor-pointer text-lg py-3 transition-all duration-200 transform hover:scale-105 ${
                      plan.highlight
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg'
                        : 'bg-slate-700 hover:bg-slate-600 border-2 border-slate-600 hover:border-slate-500 text-white'
                    }`}
                    onClick={() => handlePlanButtonClick(plan)}
                  >
                    Buy Now
                    <span className="ml-2">→</span>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* Bottom Info */}
        <div className="text-center mt-12">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600/20 to-blue-600/20 border border-green-500/30 rounded-full px-6 py-3">
            <Check className="h-5 w-5 text-green-400" />
            <span className="text-green-400 font-medium">
              Credits never expire • Instant activation • Commercial use included
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CreditPlans;