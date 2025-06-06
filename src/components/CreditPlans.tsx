// Updated CreditPlans.tsx
'use client';

import { useState, useEffect } from 'react';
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
}


const CreditPlans = () => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const userAuthenticated = status;
  
  // const expiryDate = new Date('2025-06-05T23:59:59').getTime();
  // const [timeLeft, setTimeLeft] = useState('');

  // useEffect(() => {
  //   // const saved = localStorage.getItem('offerExpired');
  //   // if (saved === 'true') return;

  //   const interval = setInterval(() => {
  //     const now = new Date().getTime();
  //     const distance = expiryDate - now;

  //     if (distance <= 0) {
  //       localStorage.setItem('offerExpired', 'true');
  //       setTimeLeft('');
  //       clearInterval(interval);
  //     } else {
  //       const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  //       const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  //       const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  //       const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  //       setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
  //     }
  //   }, 1000);

  //   return () => clearInterval(interval);
  // }, []);

  //new timer which resets after every 24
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
        localStorage.setItem('offerExpired', 'false'); // Optional: Track the reset
      } else {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiryDate]); // Dependency array includes expiryDate to re-run the effect when it changes

  const handlePlanButtonClick = async (plan: Plan) => {
    if (userAuthenticated != 'authenticated') {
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
      planName: '$5',
      price: 5,
      credits: 17,
      extra: 0,
      totalCredits: 17,
      buttonVariant: 'outline',
      actionLink: '/contact/enterprise',
    },
    {
      id: 'prod_1cvErV0CbQbtN8U8IKWDAq',
      planName: '$10',
      price: 9,
      credits: 37,
      extra: 3,
      totalCredits: 40,
      buttonVariant: 'outline',
      actionLink: '/contact/enterprise',
    },
    {
      id: 'prod_Ft4WKaxpswNuKvib0qApC',
      planName: '$30',
      price: 29,
      credits: 120,
      extra: 6,
      totalCredits: 126,
      buttonVariant: 'outline',
      actionLink: '/contact/enterprise',
    },
    {
      id: 'prod_5WNtnHvbBJfYDPc1UqcdFg',
      planName: '$50',
      price: 49,
      credits: 200,
      extra: 10,
      totalCredits: 210,
      isMostPopular: true,
      buttonVariant: 'default',
      highlight: true,
      actionLink: '/contact/enterprise',
    },
    {
      id: 'prod_2dMAyU00glhtpHLDwlAmzZ',
      planName: '$100',
      price: 99,
      credits: 400,
      extra: 20,
      totalCredits: 420,
      buttonVariant: 'outline',
      actionLink: '/demo/pro',
    },
    {
      id: 'prod_4F0pIvUDSRghCTMiLc4fRd',
      planName: '$200',
      price: 199,
      credits: 800,
      extra: 40,
      totalCredits: 840,
      buttonVariant: 'outline',
      actionLink: '/contact/enterprise',
    },
    {
      id: 'prod_4NpOzSi8HAhR6lkNntx2HT',
      planName: '$300',
      price: 299,
      credits: 1200,
      extra: 60,
      totalCredits: 1260,
      buttonVariant: 'outline',
      actionLink: '/contact/enterprise',
    },
    {
      id: 'prod_6kA5USMIyQnjf3NatvMpu0',
      planName: '$400',
      price: 399,
      credits: 1600,
      extra: 80,
      totalCredits: 1680,
      buttonVariant: 'outline',
      actionLink: '/contact/enterprise',
    },
    // {
    //   id: 'prod_jOeaEykQafNYpwloGzaCZ',
    //   planName: '$500',
    //   price: 500,
    //   credits: 2000,
    //   extra: 100,
    //   totalCredits: 2100,
    //   buttonVariant: 'outline',
    //   actionLink: '/contact/enterprise',
    // },
  
  ];
  

  return (
    <section className="py-1 md:py-1 mb-10 flex flex-col items-center mt-10">
      {isOfferActive && (
        <div className="mb-8 p-4 bg-yellow-400 text-black rounded-xl text-center font-semibold shadow-md animate-pulse">
          🔥 Limited Time Offer: 50% OFF! Ends in {timeLeft}
        </div>
      )}
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8 items-stretch justify-center">
          {plansData.map((plan) => {
            const originalPrice = (plan.price * 2).toFixed(0);
            return (
              <Card
                key={plan.id}
                className={`flex flex-col w-full max-w-md mx-auto ${plan.highlight ? 'bg-slate-800 relative border-2 border-blue-600' : 'bg-slate-900 border border-slate-700'} text-white rounded-xl shadow-xl overflow-hidden relative`}
              >
                {plan.isMostPopular && (
                  <div className="absolute h-6 m-auto translate-11/12 -top-1">
                    <Badge className="m-auto bg-blue-600 text-white px-3 py-1 text-xs font-semibold rounded-full z-10">
                      MOST POPULAR
                    </Badge>
                  </div>
                )}
                <CardHeader className="pt-8 pb-6">
                  <CardTitle className="text-4xl sm:text-5xl font-bold text-center justify-center gap-2 flex">
                    {isOfferActive && <span className="text-4xl line-through text-neutral-400 decoration-red-500  ">${originalPrice}</span>}
                    <span>${plan.price}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow text-xl px-6">
                  <div className="text-center font-semibold flex flex-col gap-2">
                    <span>Credits:</span>
                    <span className="text-xl font-bold">{plan.credits} {plan.extra !== 0 && <span className="text-blue-400">+ {plan.extra} Extra</span>}</span>
                  </div>
                </CardContent>
                <CardFooter className="mt-auto pb-8 pt-6 px-6">
                  <Button
                    className={`w-full text-md sm:text-lg py-3 ${plan.highlight ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-white hover:bg-slate-200 text-black'}`}
                    onClick={() => handlePlanButtonClick(plan)}
                  >
                    Buy now <span className="ml-2">→</span>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CreditPlans;
