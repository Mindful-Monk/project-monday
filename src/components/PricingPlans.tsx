'use client';

import { useState } from 'react';
import { Check, Component, X } from 'lucide-react';
import { Button } from '@/components/ui/button'; // Adjust path if your ui folder is elsewhere
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'; // Adjust path
import { Badge } from '@/components/ui/badge'; // Adjust path
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useSession } from 'next-auth/react';

interface FeatureItem {
  text: string;
  value: boolean;
}

interface Plan {
  id: string;
  planName: string;
  credits: number;
  yearlyPrice: number;
  monthlyPrice: number; // You'll need to define how monthly price is derived or store it directly
  description: string;
  features: FeatureItem[];
  isMostPopular?: boolean;
  buttonText: string;
  buttonVariant?: 'default' | 'outline'; // Simplified for this example
  highlight?: boolean;
  actionLink?: string; // Optional: link for the button
  productId: string;
}

const PricingPlans = () => {

  const router = useRouter();

  const { data: session, status } = useSession()

  const currentPlan = session?.user.subscriptionType
  const userAuthenticated = status
  const userId = session?.user.id
  const userEmail = session?.user.email

  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Yearly'>('Yearly');

  const handleBillingCycleChange = (cycle: 'Monthly' | 'Yearly') => {
    setBillingCycle(cycle);
  };

  async function handlePlanButtonClick (productId:string, credits:number) {
    console.log(`Button clicked for Product id: ${productId}`);
    // if (plan.actionLink) {
    //   // router.push(plan.actionLink); // If using Next.js router
    // }
    if (userAuthenticated != "authenticated") {
      router.push('/login')
      return
    }
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/creemio`, {productId, userId, userEmail, credits });
      const checkout_url = response.data.checkoutUrl.checkout_url
      window.open(checkout_url, "_blank")
      
    } catch (error) {
        console.error(error)
        alert("Failed to buy product")
    }
  };

const plansData: Plan[] = [
    {
        id: 'free',
        planName: 'Free',
        credits: 3,
        yearlyPrice: 0,
        monthlyPrice: 0, // Example: $100/year ~ $9/month. Adjust.
        description: 'Try for free',
        features: [
          { text: '3 credits one time',
            value: true
           },
          { text: 'Generate Thumbnail',
            value: true
           },
          //  { text: 'Title generate' ,
          //   value: true
          //  },
           { text: 'Multi-language support' ,
            value: true
          },
          { text: 'Custom face on thumbnails' ,
           value: true
          },
           { text: 'Commercial use' ,
            value: false
           },
           { text: 'Sketch to thumbnail' ,
            value: false
           },
           { text: '24/7 Priority assistance',
            value: false
            },
           { text: 'Enhance thumbnail' ,
            value: false
           },
           
           
          
            { text: 'Early access to new features' ,
                value: false
               },
        ],
        buttonText: (userAuthenticated != "authenticated" || currentPlan != "Free" ? "Try for free" : "Your current plan"),
        buttonVariant: 'outline',
        actionLink: '/contact/enterprise',
        productId: ""
      },
  {
    id: 'basic',
    planName: 'Basic',
    credits: 30,
    yearlyPrice: 7,
    monthlyPrice: 10, // Example: $10/year ~ $1/month. Adjust as needed.
    description: 'For your basic needs',
    features: [
      { text: '30 credits / month',
        value: true
        },
        { text: 'Generate Thumbnail',
            value: true
           },
          //  { text: 'Title generate' ,
          //   value: true
          //  },
           { text: 'Multi-language support' ,
            value: true
           },
           { text: 'Custom face on thumbnails' ,
            value: true
           },
           { text: 'Commercial use' ,
            value: true
           },
           { text: 'Sketch to thumbnail' ,
            value: false
           },
           { text: '24/7 Priority assistance',
            value: false
            },
           { text: 'Enhance thumbnail' ,
            value: false
           },
           
           
           
          
            { text: 'Early access to new features' ,
                value: false
               },
            ],
    buttonText: (userAuthenticated != "authenticated" || currentPlan != "Basic" ? "Get Basic" : "Your current plan"),
    // buttonVariant: 'outline',
    buttonVariant: 'default',
    highlight: true,
    isMostPopular: true,
    productId: (billingCycle === "Yearly"? "prod_1cvErV0CbQbtN8U8IKWDAq" : "monthly product id" ),
    actionLink: '/signup/basic',
  },
  {
    id: 'plus',
    planName: 'Plus',
    credits: 80,
    yearlyPrice: 19,
    monthlyPrice: 23, // Example: $65/year ~ $6/month (rounded). Adjust.
    description: 'Scale your capabilities',
    features: [
        { text: '80 credits / month',
            value: true
            },
            { text: 'Generate Thumbnail',
                value: true
               },
               { text: 'Title generate' ,
                value: true
               },
               { text: 'Multi-language support' ,
                value: true
               },
               { text: 'Custom face on thumbnails' ,
                value: true
               },
               { text: 'Commercial use' ,
                value: true
               },
               { text: 'Sketch to thumbnail' ,
                value: true
               },
               { text: '24/7 Priority assistance',
                value: true
                },
               { text: 'Enhance thumbnail' ,
                value: false
               },
               
               
               
              
                { text: 'Early access to new features' ,
                    value: false
                   },
    ],
    // buttonText: 'Get Plus',
    buttonText: 'Soon',
    // buttonVariant: 'default',
    // highlight: true,
    // isMostPopular: true,
    buttonVariant: 'outline',
    actionLink: '/demo/pro',
    productId: (billingCycle === "Yearly"? "" : "" ),
  },
  {
    id: 'pro',
    planName: 'Pro',
    credits: 130,
    yearlyPrice: 30,
    monthlyPrice: 39, // Example: $100/year ~ $9/month. Adjust.
    description: 'Do more with enterprise',
    features: [
        { text: '130 credits / month',
            value: true
            },
            { text: 'Generate Thumbnail',
                value: true
               },
               { text: 'Title generate' ,
                value: true
               },
               { text: 'Multi-language support' ,
                value: true
               },
               { text: 'Custom face on thumbnails' ,
                value: true
               },
               { text: 'Commercial use' ,
                value: true
               },
               { text: 'Sketch to thumbnail' ,
                value: true
               },
               { text: '24/7 Priority assistance',
                value: true
                },
               { text: 'Enhance thumbnail' ,
                value: true
               },
               
              
               
              
                { text: 'Early access to new features' ,
                    value: true
                   },
    ],
    // buttonText: 'Get Pro',
    buttonText: 'Soon',
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
    productId: (billingCycle === "Yearly"? "" : "" ),
  },
];

  return (
    <section className="py-1 md:py-1 mb-10 flex flex-col items-center mt-20">
      <div className="container mx-auto px-4">
        <div className="flex justify-center mb-4">
          <Button
            onClick={() => handleBillingCycleChange('Monthly')}
            variant={billingCycle === 'Monthly' ? 'default' : 'outline'}
            className={`rounded-r-none px-4 hover:cursor-pointer py-2 sm:px-6 sm:py-2.5 text-base sm:text-lg ${
              billingCycle === 'Monthly'
                ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                : 'bg-transparent text-slate-300 border-slate-600 hover:bg-slate-800 hover:text-white'
            }`}
          >
            Monthly
          </Button>
          <Button
            onClick={() => handleBillingCycleChange('Yearly')}
            variant={billingCycle === 'Yearly' ? 'default' : 'outline'}
            className={`rounded-l-none px-4 hover:cursor-pointer py-2 sm:px-6 sm:py-2.5 text-base sm:text-lg ${
              billingCycle === 'Yearly'
                ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                : 'bg-transparent text-slate-300 border-slate-600 hover:bg-slate-800 hover:text-white'
            }`}
          >
            Yearly
          </Button>
          {/* {billingCycle === 'Yearly' && <Badge variant="outline" className="ml-2 border-blue-400 text-blue-400">Save 20%</Badge>} */}
        </div>
        <div className=" text-center m-auto text-blue-400  mb-8">
       Get<span className="font-bold mx-2">20% off</span>with yearly plans
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 items-stretch justify-center">
          {plansData.map((plan) => {
            const displayPrice = billingCycle === 'Yearly' ? plan.yearlyPrice : plan.monthlyPrice;
            // const priceSuffix = billingCycle === 'Yearly' ? '/Yearly' : '/Monthly';

            return (
              <Card
                key={plan.id}
                className={`flex flex-col w-full max-w-md mx-auto ${
                  plan.highlight ? 'bg-slate-800 relative border-2 border-blue-600' : 'bg-slate-900 border border-slate-700'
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
                <CardHeader className={`pt-8 ${plan.isMostPopular && !plan.highlight ? 'pt-10': ''} ${plan.highlight ? 'pb-4' : 'pb-6'}`}>
                  <CardTitle className="text-2xl font-bold text-center">{plan.planName}</CardTitle>
                  <CardDescription className="text-slate-400 text-center mt-1 h-10 flex items-center justify-center"> {/* Fixed height for description */}
                    {plan.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow px-6">

                  {plan.planName === "Plus" || plan.planName === "Pro" ?
                   <div className="text-center mb-6 justify-center gap-2 text-sm flex">
                    <span className="text-4xl sm:text-5xl font-extrabold">Soon</span>
                    </div> :
                  <div className="text-center mb-6 justify-center gap-2 text-sm flex">
                    <span className="text-4xl sm:text-5xl font-extrabold">${displayPrice}</span>
                    <div className='flex-col justify-center items-center flex' >
                    <span className="text-slate-400 ">/Monthly</span>
                   {billingCycle === 'Yearly' && <span className="text-slate-400">billed yearly</span>}
                    </div>
                  </div> 
                  }
                  
                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                      {feature.value? <Check className="h-5 w-5 text-blue-500 mr-2.5 flex-shrink-0 mt-0.5" /> : <X className="h-5 w-5 text-red-800 mr-2.5 flex-shrink-0 mt-0.5" />}   
                        <span className="text-slate-300 text-sm sm:text-base">{feature.text}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter className="mt-auto pb-8 pt-6 px-6">
                  <Button
                    className={`w-full hover:cursor-pointer text-md sm:text-lg py-3 ${
                      plan.highlight
                        ? 'bg-blue-600 hover:bg-blue-700 text-white '
                        : 'bg-white  hover:bg-slate-200'
                    } ${plan.buttonVariant === 'outline' && !plan.highlight ? 'border border-slate-300' : ''}`}
                    onClick={() => handlePlanButtonClick(plan.productId, plan.credits)}
                    variant={plan.buttonVariant}
                  >
                    {plan.buttonText}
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

export default PricingPlans