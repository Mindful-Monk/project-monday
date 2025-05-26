// src/data/pricingData.ts
import { PlanDetail, FeatureDetail, PlanId } from '@/types/pricing';

export const plans: PlanDetail[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Get started',
    priceMonthly: '0',
    priceYearly: '0',
    priceSuffixMonthly: '/ month',
    priceSuffixYearly: '/ year',
    ctaText: 'Sign up for free',
    ctaLink: '#',
  },
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Start small',
    priceMonthly: '15',
    priceYearly: '144', // e.g., $12/year
    priceSuffixMonthly: '/ month',
    priceSuffixYearly: '/ year',
    ctaText: 'Start free trial',
    ctaLink: '#',
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Scale your capabilities',
    priceMonthly: '85',
    priceYearly: '816', // e.g., $68/year
    priceSuffixMonthly: '/ month',
    priceSuffixYearly: '/ year',
    ctaText: 'Explore Live Demo',
    ctaLink: '#',
    isPopular: true,
    badgeText: 'MOST POPULAR',
    // Inspired by the first image's Pro plan styling
    headerClass: 'bg-slate-800/70 border-blue-600 dark:bg-blue-600/10',
    cellClass: 'bg-slate-800/30 dark:bg-blue-600/5',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Do more with enterprise',
    priceMonthly: 'Custom',
    priceYearly: 'Custom',
    priceSuffixMonthly: '',
    priceSuffixYearly: '',
    ctaText: 'Contact Sales',
    ctaLink: '#',
  },
];

export const features: FeatureDetail[] = [
  {
    id: 'f1',
    category: 'Core Features',
    name: 'Essential chatbot capabilities',
    values: { free: true, basic: true, pro: true, enterprise: true },
    info: 'Basic features to get you started.',
  },
  {
    id: 'f2',
    category: 'Core Features',
    name: 'Communicate in languages',
    values: { free: 'Up to 3', basic: '10+ languages', pro: '50+ languages', enterprise: '100+ languages' },
  },
  {
    id: 'f3',
    category: 'Integrations',
    name: 'WordPress and Shopify',
    values: { free: false, basic: true, pro: true, enterprise: true },
  },
  {
    id: 'f4',
    category: 'Usage Limits',
    name: 'Monthly conversations',
    values: { free: 100, basic: 1000, pro: '10,000', enterprise: 'Unlimited' },
  },
  {
    id: 'f5',
    category: 'Reporting',
    name: 'Basic analytics',
    values: { free: true, basic: true, pro: false, enterprise: false }, // Example to show a feature NOT in pro
  },
  {
    id: 'f6',
    category: 'Reporting',
    name: 'Advanced automation & customization',
    values: { free: false, basic: false, pro: true, enterprise: true },
  },
  {
    id: 'f7',
    category: 'Reporting',
    name: 'In-depth insights with exportable reports',
    values: { free: false, basic: false, pro: true, enterprise: true },
  },
  {
    id: 'f8',
    category: 'Support',
    name: 'Community support',
    values: { free: true, basic: true, pro: false, enterprise: false },
  },
  {
    id: 'f9',
    category: 'Support',
    name: 'Email support',
    values: { free: false, basic: true, pro: true, enterprise: true },
  },
  {
    id: 'f10',
    category: 'Support',
    name: 'Priority assistance & onboarding',
    values: { free: false, basic: false, pro: false, enterprise: true },
  },
  {
    id: 'f11',
    category: 'Advanced',
    name: 'Deep learning-powered analytics',
    values: { free: false, basic: false, pro: false, enterprise: true }, // Ensure all plan IDs are covered
  },
  {
    id: 'f12',
    category: 'Advanced',
    name: 'No chat limits - scale as needed',
    values: { free: false, basic: false, pro: false, enterprise: true },
  },
  {
    id: 'f13',
    category: 'Usage Limits',
    name: 'Stock photos, graphics, fonts',
    values: { free: '100K+', basic: '2.2+ million', pro: '5+ million', enterprise: '141+ million' },
  }
];

// You might want to group features by category for rendering
export const featureCategories = Array.from(new Set(features.map(f => f.category)));