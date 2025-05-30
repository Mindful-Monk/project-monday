// src/data/pricingData.ts
import { PlanDetail, FeatureDetail, PlanId } from '@/types/pricing';

export const plans: PlanDetail[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Get started',
    priceMonthly: '0',
    priceYearly: '0',
    ctaText: 'Your current plan',
    ctaLink: '#',
  },
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Basic Features',
    priceMonthly: '10',
    priceYearly: '7', // $84/year
    ctaText: 'Get Basic',
    ctaLink: '#',
  },
  {
    id: 'plus',
    name: 'Plus',
    tagline: 'Power your capabilities',
    priceMonthly: '23',
    priceYearly: '19', // $228/year
    ctaText: 'Get Plus',
    ctaLink: '#',
    isPopular: true,
    badgeText: 'Most Popular',
    // Inspired by the first image's Pro plan styling
    headerClass: 'bg-slate-800/70 border-blue-600 dark:bg-blue-600/10',
    cellClass: 'bg-slate-800/30 dark:bg-blue-600/5',
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Do more with pro',
    priceMonthly: '39',
    priceYearly: '30', // $360/year
    ctaText: 'Get Pro',
    ctaLink: '#',
  },
];

export const features: FeatureDetail[] = [
  {
    id: 'f2',
    category: 'Usage Limits',
    name: 'Credits',
    values: { free: '2', basic: '30', plus: '80', pro: '130' },
  },
  {
    id: 'f1',
    category: 'Core Features',
    name: 'Generate Thumbnail',
    values: { free: true, basic: true, plus: true, pro: true },
    info: 'Basic features to get you started.',
  },
  
  {
    id: 'f3',
    category: 'Integrations',
    name: 'WordPress and Shopify',
    values: { free: false, basic: true, plus: true, pro: true },
  },
  {
    id: 'f4',
    category: 'Usage Limits',
    name: 'Monthly conversations',
    values: { free: 100, basic: 1000, plus: '10,000', pro: 'Unlimited' },
  },
  {
    id: 'f5',
    category: 'Reporting',
    name: 'Basic analytics',
    values: { free: true, basic: true, plus: false, pro: false }, // Example to show a feature NOT in pro
  },
  {
    id: 'f6',
    category: 'Reporting',
    name: 'Advanced automation & customization',
    values: { free: false, basic: false, plus: true, pro: true },
  },
  {
    id: 'f7',
    category: 'Reporting',
    name: 'In-depth insights with exportable reports',
    values: { free: false, basic: false, plus: true, pro: true },
  },
  {
    id: 'f8',
    category: 'Support',
    name: 'Community support',
    values: { free: true, basic: true, plus: false, pro: false },
  },
  {
    id: 'f9',
    category: 'Support',
    name: 'Email support',
    values: { free: false, basic: true, plus: true, pro: true },
  },
  {
    id: 'f10',
    category: 'Support',
    name: 'Priority assistance & onboarding',
    values: { free: false, basic: false, plus: false, pro: true },
  },
  {
    id: 'f11',
    category: 'Advanced',
    name: 'Deep learning-powered analytics',
    values: { free: false, basic: false, plus: false, pro: true }, // Ensure all plan IDs are covered
  },
  {
    id: 'f12',
    category: 'Advanced',
    name: 'No chat limits - scale as needed',
    values: { free: false, basic: false, plus: false, pro: true },
  },
  {
    id: 'f13',
    category: 'Usage Limits',
    name: 'Stock photos, graphics, fonts',
    values: { free: '100K+', basic: '2.2+ million', plus: '5+ million', pro: '141+ million' },
  }
];

// You might want to group features by category for rendering
export const featureCategories = Array.from(new Set(features.map(f => f.category)));