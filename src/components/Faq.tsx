'use client';

import FaqAccordion, { type FaqItem } from './FaqAccordion';
import Link from 'next/link';

const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Plans",
    question: "Can I try NeamX for free?",
    answer: "We don't offer a free tier — it keeps quality high and prevents spam. Our Basic plan at $7/mo (billed yearly) is a low-risk way to experience NeamX.",
    seoAnswer: "We don't offer a free tier to maintain quality and prevent spam. Our Basic plan at $7/mo (billed yearly) is a low-risk way to experience NeamX.",
  },
  {
    category: "Plans",
    question: "What's the difference between Basic, Plus, and Pro?",
    answer: "Basic ($7/mo yearly) gives you 20 credits/month with all core features — generate, edit, custom text, 1 custom style, and 1 face. Plus ($24/mo yearly) adds reference images, social media formats, 3 styles, and 3 faces — ideal for growing channels. Pro ($74/mo yearly) unlocks priority support, early access, 6 styles, and 5 faces — built for agencies and high-volume creators.",
    seoAnswer: "Basic at $7/mo yearly gives 20 credits/month with all core features. Plus at $24/mo adds reference images, social media formats, 3 styles, and 3 faces. Pro at $74/mo unlocks priority support, early access, and the highest limits.",
  },
  {
    category: "Plans",
    question: "Can I upgrade or downgrade my plan?",
    answer: "Yes — upgrade anytime and you only pay the prorated difference. To downgrade, contact support.",
    seoAnswer: "Yes, you can upgrade anytime with prorated billing. To downgrade, contact support.",
  },
  {
    category: "Features",
    question: "Do I own the thumbnails I create?",
    answer: "100%. Every plan includes a full commercial license — use your thumbnails on YouTube, Instagram, TikTok, client work, or anywhere else without attribution.",
    seoAnswer: "Yes, you own 100% of the commercial rights to every thumbnail you generate. Every plan includes a full commercial license.",
  },
  {
    category: "Features",
    question: "How many credits does a thumbnail cost?",
    answer: "Generating a new thumbnail costs 3-5 credits. Edits cost 1 credit.",
    seoAnswer: "Generating a new thumbnail costs 3 credits. Edits cost 1 credit.",
  },
  {
    category: "Features",
    question: "Are my thumbnails private?",
    answer: "Yes. Every plan includes Private Thumbnails — your generations are never shared in the community gallery without your consent. You stay in full control.",
    seoAnswer: "Yes, every plan includes Private Thumbnails. Your generations are never shared in the community gallery without your consent.",
  },
  {
    category: "Billing",
    question: "How does subscription billing work?",
    answer: "You choose monthly or yearly billing. Credits refresh each cycle and yearly plans save 22% — that's two months free. Yearly credits are issued upfront (12x your monthly amount) and stay valid the entire year.",
    seoAnswer: "Choose monthly or yearly billing. Credits refresh each cycle and yearly plans save 22%, equivalent to two months free.",
  },
  {
    category: "Billing",
    question: "What are extra credits?",
    answer: "If you run out before your next billing cycle, top-up packs start at $5 for 10 extra credits. They're available to active subscribers and never expire.",
    seoAnswer: "Top-up credit packs start at $5 for 10 extra credits. They never expire.",
  },
  {
    category: "Billing",
    question: "Can I cancel anytime?",
    answer: "Yes — one click from your dashboard. You keep full access until the end of your billing period. No hidden fees, no penalties, no awkward cancellation calls.",
    seoAnswer: "Yes, you can cancel anytime with one click. You keep access until the end of your billing period with no penalties.",
  },
  {
    category: "Billing",
    question: "Can I get a refund?",
    answer: (
      <span>
        If NeamX isn't working for you, email us for a refund. Full details in our{' '}
        <Link
          href="/refund-policy"
          className="text-pink-400 hover:text-pink-300 underline underline-offset-2 decoration-pink-400/40 hover:decoration-pink-300 transition-colors"
        >
          refund policy
        </Link>
        .
      </span>
    ),
    seoAnswer: "Email us within for a refund. See our refund policy at /refund-policy.",
  },
];

export default function Faq() {
  return <FaqAccordion items={FAQ_ITEMS} schemaId="faq-accordion-schema" spacing="pb-20" />;
}
