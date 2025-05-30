// src/components/PricingComparisonPage.tsx
'use client';

import React, { useState } from 'react';
import { plans, features, featureCategories } from '@/data/pricingData';
import { PlanId } from '@/types/pricing';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch'; 
import { Badge } from '@/components/ui/badge';     
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'; 
import { Check, Info, X } from 'lucide-react';

const PricingCompare: React.FC = () => {
  const [isYearly, setIsYearly] = useState(true);

  const renderFeatureValue = (value: string | boolean | number) => {
    if (typeof value === 'boolean') {
      return value ? <Check className="h-5 w-5 text-green-500 mx-auto" /> : <X className="h-5 w-5 text-red-400 mx-auto" />;
    }
    return <span className="text-sm text-center block">{value}</span>;
  };

  return (
      <TooltipProvider>
        <section className=" py-12 md:py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                Compare the Plans
              </h1>
              <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                See every plan in front of you in a glance
              </p>
            </div>

            <div className="flex justify-center items-center space-x-3 mb-10">
              <span className={`font-medium ${!isYearly ? 'text-blue-400' : 'text-slate-400'}`}>Monthly</span>
              <Switch
                checked={isYearly}
                onCheckedChange={setIsYearly}
                id="billing-cycle"
                aria-label="Toggle billing cycle"
              />
              <span className={`font-medium ${isYearly ? 'text-blue-400' : 'text-slate-400'}`}>
                Yearly
                {isYearly && <Badge variant="outline" className="ml-2 border-blue-400 text-blue-400">Save 20%</Badge>}
              </span>
            </div>

            <div className="overflow-x-auto rounded-lg shadow-xl border border-slate-800">
              <table className="min-w-full ">
                {/* Table Head */}
                <thead className="bg-slate-900 sticky top-0 z-10">
                  <tr>
                    <th className="py-6 px-4 md:px-6 text-left text-lg font-semibold sticky left-0 bg-slate-900 z-20 w-[200px] md:w-[280px]">
                      Features
                    </th>
                    {plans.map((plan) => (
                      <th
                        key={plan.id}
                        className={`py-6 px-4 md:px-6 text-center min-w-[180px] md:min-w-[220px] relative border-l border-slate-800
                        ${plan.isPopular && plan.headerClass ? plan.headerClass : ''}
                        ${plan.isPopular ? 'border-x-2' : ''}
                      `}
                      >
                        {plan.isPopular && plan.badgeText && (
                          <Badge
                            variant="default" // or a custom variant
                            className="absolute top-1 left-1/2 -translate-x-1/2 bg-blue-500 text-white px-3 text-xs "
                          >
                            {plan.badgeText}
                          </Badge>
                        )}
                        <h3 className="text-xl font-semibold my-1">{plan.name}</h3>
                        <p className="text-xs text-slate-400 mb-3 h-8">{plan.tagline}</p>
                        <div className="text-3xl md:text-4xl font-bold mb-1">
                        ${isYearly ? plan.priceYearly : plan.priceMonthly}
                        </div>
                        <p className="text-xs text-slate-400 mb-1 h-4">
                          / month
                        </p>
                        <p className="text-xs text-slate-400 mb-4 h-4">
                          {(isYearly ? 'billed yearly' : '')}
                        </p>
                        <Button
                          variant={plan.isPopular ? 'default' : 'outline'}
                          size="lg"
                          className={`w-full ${plan.isPopular ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'text-slate-50 hover:bg-slate-800 border-slate-700'}`}
                          asChild
                        >
                          <a href={plan.ctaLink}>
                            {plan.ctaText}
                          </a>
                        </Button>
                      </th>
                    ))}
                  </tr>
                </thead>

                {/* Table Body - Grouped by Category */}
                <tbody>
                  {featureCategories.map((category, catIndex) => (
                    <React.Fragment key={category}>
                      {/* Category Header Row */}
                      {featureCategories.length > 1 && (
                        <tr className={`${catIndex > 0 ? 'border-t border-slate-800' : ''}`}>
                          <td colSpan={plans.length + 1} className={`py-4 px-4 md:px-6 bg-slate-800/50 sticky left-0 z-20`}>
                            <h4 className="text-md font-semibold text-slate-300">{category}</h4>
                          </td>
                        </tr>
                      )}
                      {/* Feature Rows for this category */}
                      {features.filter(f => f.category === category).map((feature, featureIndex) => (
                        <tr
                          key={feature.id}
                          className={`border-t border-slate-800 hover:bg-slate-800/50 transition-colors duration-150 ease-in-out group`}
                        >
                          <td className="py-4 px-4 md:px-6 text-sm text-slate-300 sticky left-0 bg-slate-900 group-hover:bg-slate-800/50 z-20 transition-colors duration-150 ease-in-out">
                            <div className="flex items-center">
                              <span>{feature.name}</span>
                              {feature.info && (
                                <Tooltip delayDuration={100}>
                                  <TooltipTrigger asChild>
                                    <button className="ml-2 text-slate-500 hover:text-slate-300">
                                      <Info className="h-4 w-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-slate-800 text-slate-50 border-slate-700 max-w-xs">
                                    <p>{feature.info}</p>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </td>
                          {plans.map((plan) => (
                            <td
                              key={`${feature.id}-${plan.id}`}
                              className={`py-4 px-4 md:px-6 text-center border-l border-slate-800
                              ${plan.isPopular && plan.cellClass ? plan.cellClass : ''}
                              ${plan.isPopular ? 'border-x-2' : ''}
                              group-hover:bg-slate-800/50 transition-colors duration-150 ease-in-out
                            `}
                            >
                              {renderFeatureValue(feature.values[plan.id as PlanId] !== undefined ? feature.values[plan.id as PlanId] : false)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-center text-sm text-slate-500 mt-10">
              Need something different? <a href="/contact-sales" className="text-blue-400 hover:underline">Contact us</a> for a custom solution.
            </p>
          </div>
        </section>
      </TooltipProvider>
  );
};

export default PricingCompare;