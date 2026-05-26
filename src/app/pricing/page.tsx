import Faq from '@/components/Faq'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PricingPlans from '@/components/PricingPlans'
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import PaymentMethodsSection from '../customElements/PaymentMethodsSection'
import { getCountryFromIp } from '@/lib/getCountryFromIp';
import CreditPlans from '@/components/CreditPlans';
import type { Metadata } from 'next';
import FeatureComparisonTable from '@/components/FeatureComparisonTable';
import { ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pricing — Plans & Credits',
  description:
    'Choose the NeamX plan that fits your channel. Generate high-CTR YouTube thumbnails with AI — starting at $7/mo. 14-day money-back guarantee.',
  keywords:
    'NeamX pricing, AI thumbnail pricing, YouTube thumbnail plans, thumbnail generator cost, AI thumbnail subscription',
  alternates: {
    canonical: 'https://neamx.com/pricing',
  },
  openGraph: {
    title: 'NeamX Pricing — AI Thumbnail Plans',
    description:
      'Generate high-CTR thumbnails from $7/mo. Trusted by 550,000+ creators. 14-day money-back guarantee.',
    url: 'https://neamx.com/pricing',
    type: 'website',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'NeamX Pricing Plans',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NeamX Pricing — AI Thumbnail Plans',
    description:
      'Generate high-CTR thumbnails from $7/mo. Trusted by 550,000+ creators.',
    images: ['/og-image.webp'],
  },
};

async function Page() {

  const paymentMethods = [
    {
      name: 'Mastercard',
      logo: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNFQjAwMUYiLz4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNGRkY1RjAiLz4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNGRjVGMDAiLz4KPC9zdmc+',
      bgClass: 'bg-linear-to-br from-red-500/20 to-orange-500/20'
    },
    {
      name: 'Visa',
      logo: '/media/icons8-visa.svg',
      bgClass: 'bg-linear-to-br from-blue-700/20 to-blue-800/20'
    },
    {
      name: 'Google Pay',
      logo: '/media/google-pay-primary-logo-logo-svgrepo-com.svg',
      bgClass: 'bg-linear-to-br to-zinc-600/20'
    },
    {
      name: 'Discover',
      logo: '/media/icons8-discover-card.svg',
      bgClass: 'bg-linear-to-br from-orange-500/20 to-red-500/20'
    },
    {
      name: 'Apple Pay',
      logo: '/media/icons8-apple-pay.svg',
      bgClass: 'bg-linear-to-br from-white/90 to-white/40'
    },

    {
      name: 'American Express',
      logo: '/media/amex-svgrepo-com.svg',
      bgClass: 'bg-linear-to-br from-blue-800/20 to-gray-700/20'
    }
  ];


  const forwarded = (await headers()).get('x-forwarded-for');
  const ip = forwarded?.split(',')[0] ?? '127.0.0.1';

  let userCountryCode = await getCountryFromIp(ip);

  if (userCountryCode === 'IN') {
    console.log("Redirecting to India-specific pricing page.");
    redirect('/pricing/in');
  }

  /* JSON-LD structured data for pricing */
  const pricingSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "NeamX Pricing",
    "description": "Choose the NeamX plan that fits your channel. Generate high-CTR YouTube thumbnails with AI.",
    "url": "https://neamx.com/pricing",
    "mainEntity": {
      "@type": "Product",
      "name": "NeamX AI Thumbnail Maker",
      "description": "AI-powered thumbnail generation for YouTube, Instagram & Facebook",
      "brand": { "@type": "Brand", "name": "NeamX" },
      "offers": [
        {
          "@type": "Offer",
          "name": "Basic Plan",
          "price": "7.00",
          "priceCurrency": "USD",
          "priceValidUntil": "2027-12-31",
          "availability": "https://schema.org/InStock",
          "url": "https://neamx.com/pricing"
        },
        {
          "@type": "Offer",
          "name": "Plus Plan",
          "price": "24.00",
          "priceCurrency": "USD",
          "priceValidUntil": "2027-12-31",
          "availability": "https://schema.org/InStock",
          "url": "https://neamx.com/pricing"
        },
        {
          "@type": "Offer",
          "name": "Pro Plan",
          "price": "74.00",
          "priceCurrency": "USD",
          "priceValidUntil": "2027-12-31",
          "availability": "https://schema.org/InStock",
          "url": "https://neamx.com/pricing"
        }
      ]
    }
  };

  return (
    <div className="relative">

      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchema) }}
      />

      <Header />

      {/* Pricing Plans Section */}
      <section id="pricing-plans" aria-label="Subscription Plans">
        <div className="pt-20">
          <PricingPlans />
        </div>
      </section>

      {/* Feature Comparison Table */}
      <section id="compare-plans" aria-label="Compare Plans">
        <div className="max-w-7xl mx-auto px-4">
          <FeatureComparisonTable />
        </div>
      </section>

      {/* Extra Credit Packs */}
      <section id="credit-packs" aria-label="Extra Credit Packs">
        <CreditPlans />
      </section>

      {/* Payment Methods */}
      <section id="payment-methods" aria-label="Payment Methods" className="max-w-7xl py-20 mx-auto px-4 ">
        <PaymentMethodsSection paymentMethods={paymentMethods} />
        {/* Footer Trust */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-zinc-500 text-xs bg-white/[0.03] px-4 rounded-full border border-white/[0.05]">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Payments secured by Dodopayments</span>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" aria-label="Frequently Asked Questions">
        <Faq />
      </section>

      <Footer />
    </div>
  )
}

export default Page;