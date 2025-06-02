'use client';

import { useState } from 'react';
import { Check, Component, X } from 'lucide-react';
import { Button } from '@/components/ui/button'; // Adjust path if your ui folder is elsewhere
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'; // Adjust path
import { Badge } from '@/components/ui/badge'; // Adjust path

interface Plan {
  id: string;
  planName: string;
  price: number;
  credits: number;
  save: number;
  isMostPopular?: boolean;
  buttonVariant?: 'default' | 'outline'; // Simplified for this example
  highlight?: boolean;
  actionLink?: string; // Optional: link for the button
}

const plansData: Plan[] = [
  {
    id: '$2',
    planName: '$2',
    price: 171,
    credits: 16,
    save: 0,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$5',
    planName: '$5',
    price: 429,
    credits: 40,
    save: 2,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$15',
    planName: '$15',
    price: 1299,
    credits: 120,
    save: 6,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$25',
    planName: '$25',
    price: 2149,
    credits: 400,
    save: 10,
    isMostPopular: true,
    buttonVariant: 'default',
    highlight: true,
    actionLink: '/demo/pro',
  },
  {
    id: '$50',
    planName: '$50',
    price: 4129,
    credits: 700,
    save: 20,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$100',
    planName: '$100',
    price: 8549,
    credits: 1500,
    save: 40,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$150',
    planName: '$150',
    price: 12849,
    credits: 2100,
    save: 60,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$200',
    planName: '$200',
    price: 17119,
    credits: 3300,
    save: 80,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },

];

const CreditPlansIndia = () => {
  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Yearly'>('Yearly');

  const handleBillingCycleChange = (cycle: 'Monthly' | 'Yearly') => {
    setBillingCycle(cycle);
  };

  const handlePlanButtonClick = (planName: string) => {
    // console.log(`Button clicked for ${plan.planName}. Action: ${plan.actionLink || 'No link defined'}`);
    // if (plan.actionLink) {
    //   // router.push(plan.actionLink); // If using Next.js router
    // }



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
                  ₹{plan.price}
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow text-xl px-6">
                  <div className="text-center items-center justify-center gap-2 font-semibold flex flex-col">
                    <span>Credits:</span>
                    <span className="text-xl items-center flex gap-2 font-bold text-center">{plan.credits}
                    {plan.save!=0 && <span className=" text-blue-400">+ {plan.save} Extra</span>}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="mt-auto pb-8 pt-6 px-6">
                  <Button
                    className={`w-full hover:cursor-pointer text-md sm:text-lg py-3 ${plan.highlight
                        ? 'bg-blue-600 hover:bg-blue-700 text-white '
                        : 'bg-white  hover:bg-slate-200'
                      } ${plan.buttonVariant === 'outline' && !plan.highlight ? 'border border-slate-300' : ''}`}
                    onClick={() => handlePlanButtonClick(plan.planName)}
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

export default CreditPlansIndia