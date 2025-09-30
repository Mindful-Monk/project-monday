import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MessageCircle } from "lucide-react";

const Faq = () => {
  const faqItems = [
    {
      question: "Can I try NeamX for free?",
      answer:
        "We currently don't offer free credits to prevent spam and misuse. But don't worry — our one-time credit packs are affordable and perfect for getting started, with no commitments. Give them a try and experience the power of Neamx! 💫",
      category: "pricing"
    },
    {
      question: "Do I own the copyright for the thumbnails?",
      answer:
        "Yes! You get full copyright and commercial rights for any thumbnails you create using purchased credits.",
      category: "legal"
    },
    {
      question: "Do you offer subscriptions?",
      answer:
        "No subscriptions here! Just easy, one-time credit packs. Buy extra credits whenever you need — no commitments, no recurring payments. Simple and flexible!",
      category: "pricing"
    },
    {
      question: "Do credits expire?",
      answer:
        "Yes, but you've got plenty of time! Your credits are valid for a full year from the date of purchase.",
      category: "pricing"
    },
    {
      question: "Can I get a refund?",
      answer: "Yes, we offer refunds — but only for unused credits. Please check our refund policy at /refund-policy.",
      category: "legal"
    },
    {
      question: "Do I need design skills to use NeamX?",
      answer:
        "Not at all. NeamX is beginner-friendly and requires zero design experience.",
      category: "features"
    },
    {
      question: "How many credits does one thumbnail cost?",
      answer:
        "It usually costs between 2 to 4 credits per thumbnail, depending on the style and features you choose.",
      category: "pricing"
    },
  ];

  // Build JSON-LD schema dynamically
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqItems.map(item => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": typeof item.answer === "string" ? item.answer : "Check our site for details." // Fallback for JSX answers
      }
    }))
  };

  return (
    <section className="w-full py-16 sm:py-20 lg:py-24 relative overflow-hidden">
      {/* Inject JSON-LD schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16 lg:mb-20">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-6 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-sm border border-white/20 dark:border-white/10">
            <MessageCircle className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-200 dark:to-white bg-clip-text text-transparent mb-4 sm:mb-6">
            Your Questions, Answered
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Find quick and clear answers to common questions about NeamX.
          </p>
        </div>

        {/* Accordion */}
        <div className="max-w-4xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqItems.map((item, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="group relative overflow-hidden rounded-2xl border-0 bg-white/60 dark:bg-gray-900/60 backdrop-blur-lg shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/20 via-white/10 to-white/20 dark:from-white/10 dark:via-white/5 dark:to-white/10 p-[1px]">
                  <div className="w-full h-full rounded-2xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl"></div>
                </div>
                <div className="relative z-10">
                  <AccordionTrigger className="px-6 sm:px-8 py-6 sm:py-8 text-left hover:no-underline group-hover:bg-white/40 dark:group-hover:bg-gray-800/40 transition-all duration-300 rounded-t-2xl">
                    <div className="flex items-start gap-4 w-full">
                      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mt-1">
                        <div className="w-2 h-2 rounded-full bg-blue-500 dark:bg-blue-400"></div>
                      </div>
                      <span className="text-base sm:text-lg lg:text-xl font-semibold text-gray-900 dark:text-white text-left leading-tight">
                        {item.question}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 sm:px-8 pb-6 sm:pb-8 text-gray-700 dark:text-gray-300 text-sm sm:text-base lg:text-lg leading-relaxed">
                    <div className="pl-12 border-l-2 border-blue-200 dark:border-blue-800 ml-4">
                      {item.answer}
                    </div>
                  </AccordionContent>
                </div>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default Faq;
