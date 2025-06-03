'use client';

import { useState } from 'react';
import { Check, Component, X } from 'lucide-react';
import { Button } from '@/components/ui/button'; // Adjust path if your ui folder is elsewhere
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'; // Adjust path
import { Badge } from '@/components/ui/badge'; // Adjust path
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
  buttonVariant?: 'default' | 'outline'; // Simplified for this example
  highlight?: boolean;
  actionLink?: string; // Optional: link for the button
}

const plansData: Plan[] = [
  {
    id: 'prod_1cvErV0CbQbtN8U8IKWDAq',
    planName: '$10',
    price: 10,
    credits: 40,
    extra: 0,
    totalCredits: 40,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: 'prod_Ft4WKaxpswNuKvib0qApC',
    planName: '$30',
    price: 30,
    credits: 120,
    extra: 6,
    totalCredits: 126,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: 'prod_5WNtnHvbBJfYDPc1UqcdFg',
    planName: '$50',
    price: 50,
    credits: 200,
    extra: 10,
    totalCredits: 210,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: 'prod_2dMAyU00glhtpHLDwlAmzZ',
    planName: '$100',
    price: 100,
    credits: 400,
    extra: 20,
    totalCredits: 420,
    isMostPopular: true,
    buttonVariant: 'default',
    highlight: true,
    actionLink: '/demo/pro',
  },
  {
    id: 'prod_4F0pIvUDSRghCTMiLc4fRd',
    planName: '$200',
    price: 800,
    credits: 700,
    extra: 40,
    totalCredits: 840,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: 'prod_4NpOzSi8HAhR6lkNntx2HT',
    planName: '$300',
    price: 1200,
    credits: 1500,
    extra: 60,
    totalCredits: 1260,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: 'prod_6kA5USMIyQnjf3NatvMpu0',
    planName: '$400',
    price: 400,
    credits: 1600,
    extra: 80,
    totalCredits: 1680,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: 'prod_jOeaEykQafNYpwloGzaCZ',
    planName: '$500',
    price: 500,
    credits: 2000,
    extra: 100,
    totalCredits: 2100,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },

];

const CreditPlans = () => {

  const router = useRouter();

  const { data: session, status } = useSession()
  const userAuthenticated = status

  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Yearly'>('Yearly');

  const handleBillingCycleChange = (cycle: 'Monthly' | 'Yearly') => {
    setBillingCycle(cycle);
  };

  async function handlePlanButtonClick(plan: Plan) {
    if (userAuthenticated != "authenticated") {
      router.push('/login')
      return
    }
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/creemio`, { planId: plan.id, userId: session?.user.id, userEmail: session?.user.email, credits: plan.totalCredits });
      const checkout_url = response.data.checkoutUrl.checkout_url
      window.open(checkout_url, "_blank")

    } catch (error) {
      console.error(error)
      alert("Failed to buy product")
    }
  };

return (
  <section className="py-1 md:py-1 mb-10 flex flex-col items-center mt-20">
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8 items-stretch justify-center">
        {plansData.map((plan) => {
          return (
            <Card
              key={plan.id}
              className={`flex flex-col w-full max-w-md mx-auto ${plan.highlight ? 'bg-slate-800 relative border-2 border-blue-600' : 'bg-slate-900 border border-slate-700'
                } text-white rounded-xl shadow-xl overflow-hidden relative`} // Added overflow-hidden and relative for badge
            >
              {plan.isMostPopular && (
                <div className="absolute h-6 m-auto translate-11/12 -top-1"> {/* Container for badge positioning */}
                  <Badge
                    variant="default"
                    className=" m-auto bg-blue-600 text-white px-3 py-1 text-xs font-semibold rounded-full z-10"
                  >
                    MOST POPULAR
                  </Badge>
                </div>
              )}
              <CardHeader className={`pt-8 ${plan.isMostPopular && !plan.highlight ? 'pt-10' : ''} ${plan.highlight ? 'pb-4' : 'pb-6'}`}>
                <CardTitle className="text-4xl mt-5 sm:text-5xl font-extrabold text-center justify-center gap-2 flex">
                  ${plan.price}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-grow text-xl px-6">
                <div className="text-center items-center justify-center gap-2 font-semibold flex flex-col">
                  <span>Credits:</span>
                  <span className="text-xl items-center flex gap-2 font-bold text-center">{plan.credits}
                    {plan.extra != 0 && <span className=" text-blue-400">+ {plan.extra} Extra</span>}
                  </span>
                </div>
              </CardContent>
              <CardFooter className="mt-auto pb-8 pt-6 px-6">
                <Button
                  className={`w-full hover:cursor-pointer text-md sm:text-lg py-3 ${plan.highlight
                    ? 'bg-blue-600 hover:bg-blue-700 text-white '
                    : 'bg-white  hover:bg-slate-200'
                    } ${plan.buttonVariant === 'outline' && !plan.highlight ? 'border border-slate-300' : ''}`}
                    onClick={() => handlePlanButtonClick(plan)}
                  variant={plan.buttonVariant}
                >
                  Buy now
                  <span className="ml-2">→</span>
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  </section>
);
}

export default CreditPlans