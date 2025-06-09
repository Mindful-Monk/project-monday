'use client';

import { useState } from 'react';
import { Check, Component, X, Sparkles, Crown, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  monthlyPrice: number;
  description: string;
  features: FeatureItem[];
  isMostPopular?: boolean;
  buttonText: string;
  buttonVariant?: 'default' | 'outline';
  highlight?: boolean;
  icon?: React.ReactNode;
}

const PricingPlans = () => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false)

  const currentPlan = session?.user.subscriptionType || 'Free';
  const userAuthenticated = status;
  const userId = session?.user.id;
  const userEmail = session?.user.email;

  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Yearly'>('Yearly');

  const handleBillingCycleChange = (cycle: 'Monthly' | 'Yearly') => {
    setBillingCycle(cycle);
  };

  // Helper function to determine plan hierarchy
  const getPlanLevel = (planName: string): number => {
    const levels: { [key: string]: number } = {
      'Free': 0,
      'Basic': 1,
      'Plus': 2,
      'Pro': 3
    };
    return levels[planName] || 0;
  };

  const currentPlanLevel = getPlanLevel(currentPlan);

  async function handlePlanButtonClick(plan: Plan) {
    console.log(`Button clicked for Product id: ${plan.id}`);
    console.log(`Button clicked for credits: ${plan.credits}`);

    if (userAuthenticated !== "authenticated") {
      router.push('/login');
      return;
    }

    const planLevel = getPlanLevel(plan.planName);

    // If trying to downgrade, show upgrade modal
    if (currentPlan != "Free" && (planLevel > currentPlanLevel || planLevel < currentPlanLevel)) {
      setShowUpgradeModal(true);
      return;
    }

    // If current plan, do nothing
    if (plan.planName === currentPlan) {
      return;
    }

    try {
      setIsLoading(true)
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/creemio`, {
        planId: plan.id,
        userId,
        userEmail,
        credits: plan.credits,
        planName: plan.planName
      });
      const checkout_url = response.data.checkoutUrl.checkout_url;
      // window.open(checkout_url, "_blank");
      window.location.href = checkout_url
      // window.open(checkout_url, "_blank");
    } catch (error) {
      console.error(error);
      alert("Failed to process request");
    } finally{
      setIsLoading(false)
    }
  }

  const getButtonText = (planName: string) => {
    if (planName === currentPlan) {
      return "Your Current Plan";
    }

    const planLevel = getPlanLevel(planName);
    if (planLevel < currentPlanLevel) {
      return "Contact Us";
    }

    // return `Get ${planName}`;
    return `Try for free`;
  };

  const getButtonVariant = (planName: string, highlight?: boolean): 'default' | 'outline' => {
    if (planName === currentPlan) {
      return 'outline';
    }

    const planLevel = getPlanLevel(planName);
    if (planLevel < currentPlanLevel) {
      return 'outline';
    }

    return highlight ? 'default' : 'outline';
  };

  const isButtonDisabled = (planName: string) => {
    return planName === currentPlan || getPlanLevel(planName) < currentPlanLevel;
  };

  const plansData: Plan[] = [
    {
      id: (billingCycle === "Yearly" ? "prod_5snL5dyr0H4GbxwHItDqhB" : "prod_jrmZgCojfmmQfC7ak5hRJ"),
      planName: 'Basic',
      credits: (billingCycle === "Yearly" ? 348 : 30),
      yearlyPrice: 9,
      monthlyPrice: 14,
      description: 'Perfect for getting started',
      icon: <Sparkles className="h-6 w-6 text-blue-400" />,
      features: [
        { text: `${billingCycle === "Yearly" ? 348 : 30} credits`, value: true },
        { text: 'Generate Thumbnail', value: true },
        { text: 'Multi-language support', value: true },
        { text: 'Custom face on thumbnails', value: true },
        { text: 'Commercial use', value: true },
        { text: 'Custom text on thumbnails', value: false },
        // { text: 'Sketch to thumbnail', value: false },
        { text: '24/7 Priority assistance', value: false },
        // { text: 'Enhance thumbnail', value: false },
        { text: 'Early access to new features', value: false },
      ],
      buttonText: getButtonText('Basic'),
      buttonVariant: getButtonVariant('Basic', true),
      // highlight: true,
      // isMostPopular: true,
    },
    {
      id: (billingCycle === "Yearly" ? "prod_38VJeO0HxSUOh18QaFTJ1F" : "prod_6aCJ6jp9qsdUPen5GRV5lo"),
      planName: 'Plus',
      credits: (billingCycle === "Yearly" ? 756 : 70),
      yearlyPrice: 19,
      monthlyPrice: 28,
      description: 'Scale your content creation',
      icon: <Crown className="h-6 w-6 text-purple-400" />,
      features: [
        { text: `${billingCycle === "Yearly" ? 756 : 70} credits`, value: true },
        { text: 'Generate Thumbnail', value: true },
        // { text: 'Title generate', value: true },
        { text: 'Multi-language support', value: true },
        { text: 'Custom face on thumbnails', value: true },
        { text: 'Commercial use', value: true },
        { text: 'Custom text on thumbnails', value: true },
        // { text: 'Sketch to thumbnail', value: true },
        { text: '24/7 Priority assistance', value: false },
        // { text: 'Enhance thumbnail', value: false },
        { text: 'Early access to new features', value: false },
      ],
      buttonText: getButtonText('Plus'),
      buttonVariant: getButtonVariant('Plus'),
      highlight: true,
      isMostPopular: true,
    },
    {
      id: (billingCycle === "Yearly" ? "prod_6bRFugOIeqtAiLiCHXj2Cm" : "prod_4CstKPFav8SFCMunZv7LlO"),
      planName: 'Pro',
      credits: (billingCycle === "Yearly" ? 1536 : 120),
      yearlyPrice: 39,
      monthlyPrice: 47,
      description: 'Enterprise-grade capabilities',
      icon: <Zap className="h-6 w-6 text-yellow-400" />,
      features: [
        { text: `${billingCycle === "Yearly" ? 1536 : 120} credits`, value: true },
        { text: 'Generate Thumbnail', value: true },
        // { text: 'Title generate', value: true },
        { text: 'Multi-language support', value: true },
        { text: 'Custom face on thumbnails', value: true },
        { text: 'Commercial use', value: true },
        { text: 'Custom text on thumbnails', value: true },
        // { text: 'Sketch to thumbnail', value: true },
        { text: '24/7 Priority assistance', value: true },
        // { text: 'Enhance thumbnail', value: true },
        { text: 'Early access to new features', value: true },
      ],
      buttonText: getButtonText('Pro'),
      buttonVariant: getButtonVariant('Pro'),
    },
  ];

  return (
    <>
      <section className="py-1 md:py-1 mb-10 flex flex-col items-center mt-20 relative">
        <div className="container mx-auto px-4">
          {/* Billing Toggle */}
          <div className="flex justify-center mb-4">
            <div className="relative bg-slate-800 p-1 rounded-lg border border-slate-700">
              <Button
                onClick={() => handleBillingCycleChange('Monthly')}
                variant={billingCycle === 'Monthly' ? 'default' : 'ghost'}
                className={`rounded-r-none px-4 hover:cursor-pointer py-2 sm:px-6 sm:py-2.5 text-base sm:text-lg transition-all duration-200 ${billingCycle === 'Monthly'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
              >
                Monthly
              </Button>
              <Button
                onClick={() => handleBillingCycleChange('Yearly')}
                variant={billingCycle === 'Yearly' ? 'default' : 'ghost'}
                className={`rounded-l-none px-4 hover:cursor-pointer py-2 sm:px-6 sm:py-2.5 text-base sm:text-lg transition-all duration-200 ${billingCycle === 'Yearly'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
              >
                Yearly
              </Button>
            </div>
          </div>

          {/* Savings Badge */}
          <div className="text-center m-auto mb-8">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-full px-4 py-2">
              <Sparkles className="h-4 w-4 text-blue-400" />
              <span className="text-blue-400">
                Get <span className="font-bold mx-1">20% off</span> with yearly plans
              </span>
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch w-5/6 m-auto justify-center">
            {plansData.map((plan) => {
              const displayPrice = billingCycle === 'Yearly' ? plan.yearlyPrice : plan.monthlyPrice;
              const isCurrentPlan = plan.planName === currentPlan;
              const isDowngrade = getPlanLevel(plan.planName) < currentPlanLevel;

              return (
                <Card
                  key={plan.id}
                  className={`flex flex-col w-full max-w-md mx-auto transition-all duration-300 hover:scale-105 ${plan.highlight
                    ? 'bg-gradient-to-br from-slate-800 to-slate-900 relative border-2 border-blue-500 shadow-2xl shadow-blue-500/20'
                    : 'bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 hover:border-slate-600'
                    } text-white rounded-xl overflow-hidden relative group`}
                >
                  {/* Animated background gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${plan.highlight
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

                  {isCurrentPlan && (
                    <div className="absolute top-3 right-1 z-10">
                      <Badge className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-3 py-1 text-xs font-semibold rounded-full shadow-lg">
                        ✓ ACTIVE
                      </Badge>
                    </div>
                  )}

                  <CardHeader className={`pt-8 pb-4 relative z-10 ${plan.isMostPopular ? 'pt-10' : ''}`}>
                    <div className="flex items-center justify-center gap-3 mb-2">
                      {plan.icon}
                      <CardTitle className="text-2xl font-bold text-center">{plan.planName}</CardTitle>
                    </div>
                    <CardDescription className="text-slate-400 text-center mt-1 h-10 flex items-center justify-center">
                      {plan.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-grow px-6 relative z-10">
                    <div className="text-center mb-6 justify-center gap-2 text-sm flex">
                      <span className="text-4xl sm:text-5xl font-extrabold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                        ${displayPrice}
                      </span>
                      <div className='flex-col justify-center items-center flex'>
                        <span className="text-slate-400">/Monthly</span>
                        {billingCycle === 'Yearly' && <span className="text-slate-400 text-xs">billed yearly</span>}
                      </div>
                    </div>

                    <ul className="space-y-3">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start group/feature">
                          {feature.value ? (
                            <Check className="h-5 w-5 text-green-400 mr-2.5 flex-shrink-0 mt-0.5 group-hover/feature:scale-110 transition-transform" />
                          ) : (
                            <X className="h-5 w-5 text-red-500/60 mr-2.5 flex-shrink-0 mt-0.5" />
                          )}
                          <span className={`text-sm sm:text-base transition-colors ${feature.value ? 'text-slate-200' : 'text-slate-500'
                            }`}>
                            {feature.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>

                  <CardFooter className="mt-auto pb-8 pt-6 px-6 relative z-10">
                    <Button
                      className={`w-full hover:cursor-pointer text-md sm:text-lg py-3 transition-all duration-200 transform hover:scale-105 ${isCurrentPlan
                        ? 'bg-green-600/20 border-2 border-green-500 text-green-400 hover:bg-green-600/30'
                        : isDowngrade
                          ? 'bg-slate-700 border-2 border-slate-600 text-slate-400 cursor-not-allowed hover:scale-100'
                          : plan.highlight
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg'
                            : 'bg-slate-700 hover:bg-slate-600 border-2 border-slate-600 hover:border-slate-500 text-white'
                        } ${isLoading ? 'opacity-80 cursor-not-allowed hover:scale-100' : ''}`}
                      onClick={() => handlePlanButtonClick(plan)}
                      variant={getButtonVariant(plan.planName, plan.highlight)}
                      disabled={isButtonDisabled(plan.planName) && !isDowngrade || isLoading}
                    >
                      <div className="flex items-center justify-center">
                        {isLoading ? (
                          <>
                            {/* Spinner */}
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-current border-t-transparent mr-2"></div>
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            <span>{getButtonText(plan.planName)}</span>
                            {!isCurrentPlan && !isDowngrade && <span className="ml-2">→</span>}
                          </>
                        )}
                      </div>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 mb-4">
                <Component className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">
                Need to Change Your Plan?
              </h3>
              <p className="text-slate-400 mb-6">
                To modify your subscription, please contact our support team. We'll help you with the transition.
              </p>
              <div className="flex gap-3">
                <Button
                  onClick={() => setShowUpgradeModal(false)}
                  variant="outline"
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setShowUpgradeModal(false);
                    // Add contact logic here
                    window.open('mailto:support@neamx.com', '_blank');
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  Contact Us
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default PricingPlans;