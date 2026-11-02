import PaymentMethodsSection from '@/app/customElements/PaymentMethodsSection'
import CreditPlansIndia from '@/components/CreditsPlansIndia'
import FeatureComparisonTableIndia from '@/components/FeatureComparisonTableIndia'
import FaqIndia from '@/components/FaqIndia'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import React from 'react'
import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react'
import FeatureComparisonTable from '@/components/FeatureComparisonTable'

export const metadata: Metadata = {
  title: 'Pricing India — AI Thumbnail Credits',
  description:
    'Buy NeamX AI thumbnail credits with UPI, cards & more. Pay-as-you-go pricing starting at ₹299. No subscriptions. Used by 550,000+ creators.',
  keywords:
    'NeamX pricing India, AI thumbnail India, YouTube thumbnail credits India, thumbnail generator India, NeamX INR pricing',
  alternates: {
    canonical: 'https://neamx.com/pricing/in',
  },
  openGraph: {
    title: 'NeamX India Pricing — AI Thumbnail Credits',
    description:
      'Buy AI thumbnail credits starting at ₹299. Pay with UPI, cards & more. No subscriptions.',
    url: 'https://neamx.com/pricing/in',
    type: 'website',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'NeamX India Pricing',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NeamX India Pricing — AI Thumbnail Credits',
    description:
      'Buy AI thumbnail credits starting at ₹299. Trusted by 550,000+ creators.',
    images: ['/og-image.webp'],
  },
};

const Page = () => {

  const paymentMethods = [
    {
      name: 'UPI',
      logo: '/media/icons8-bhim.svg',
      bgClass: 'bg-linear-to-br from-blue-500/20 to-blue-600/20'
    },
    {
      name: 'Mastercard',
      logo: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNFQjAwMUYiLz4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNGRkY1RjAiLz4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNGRjVGMDAiLz4KPC9zdmc+',
      bgClass: 'bg-linear-to-br from-red-500/20 to-orange-500/20'
    },
    {
      name: 'RuPay',
      logo: '/media/icons8-rupay-100.webp',
      bgClass: 'bg-linear-to-br from-white/90 to-white/40'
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
      name: 'American Express',
      logo: '/media/amex-svgrepo-com.svg',
      bgClass: 'bg-linear-to-br from-blue-800/20 to-gray-700/20'
    }
  ];

  /* JSON-LD structured data for India pricing */
  const pricingSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "NeamX India Pricing",
    "description": "Buy NeamX AI thumbnail credits with UPI, cards & more. Pay-as-you-go pricing in INR.",
    "url": "https://neamx.com/pricing/in",
    "mainEntity": {
      "@type": "Product",
      "name": "NeamX AI Thumbnail Maker",
      "description": "AI-powered thumbnail generation for YouTube, Instagram & Facebook",
      "brand": { "@type": "Brand", "name": "NeamX" },
      "offers": [
        {
          "@type": "Offer",
          "name": "Basic Credits",
          "price": "299",
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock",
          "url": "https://neamx.com/pricing/in"
        },
        {
          "@type": "Offer",
          "name": "Plus Credits",
          "price": "699",
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock",
          "url": "https://neamx.com/pricing/in"
        },
        {
          "@type": "Offer",
          "name": "Pro Credits",
          "price": "1499",
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock",
          "url": "https://neamx.com/pricing/in"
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

      {/* Credit Plans */}
      <section id="credit-plans-india" aria-label="Credit Plans">
        <div id="pricing-plans" className="pt-20 scroll-mt-20">
          <div id="credit-packs" className="scroll-mt-20"><CreditPlansIndia /></div>
        </div>
      </section>

      {/* Feature Comparison Table */}
      <section id="compare-plans" aria-label="Compare Plans">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <FeatureComparisonTableIndia />
        </div>
      </section>

      {/* Payment Methods */}
      <section id="payment-methods" aria-label="Payment Methods" className="max-w-7xl mx-auto px-4">
        <PaymentMethodsSection paymentMethods={paymentMethods} />
        {/* Footer Trust */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-zinc-500 text-xs bg-white/[0.03] px-4 rounded-full border border-white/[0.05]">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Payments secured by Cashfree</span>
          </div>
        </div>

      </section>

      {/* FAQ */}
      <section id="faq" aria-label="Frequently Asked Questions">
        <FaqIndia />
      </section>

      <Footer />
    </div>
  )
}

export default Page
