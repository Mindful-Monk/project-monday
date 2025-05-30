// src/types/pricing.ts  (or any preferred location)
export type PlanId = 'free' | 'basic' | 'pro' | 'plus';

export interface PlanDetail {
  id: PlanId;
  name: string;
  tagline?: string;
  priceMonthly: string;
  priceYearly: string;
  ctaText: string;
  ctaLink: string;
  isPopular?: boolean;
  // Classes for styling the popular plan column
  headerClass?: string;
  cellClass?: string;
  badgeText?: string;
}

export interface FeatureDetail {
  id: string;
  category: string; // To group features if needed
  name: string;
  info?: string; // Tooltip text
  values: Record<PlanId, string | boolean | number>; // true for check, false for dash, string/number for text
}