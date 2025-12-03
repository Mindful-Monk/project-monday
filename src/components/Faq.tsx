'use client';

import React, { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Plus, Minus, MessageCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const Faq = () => {
  const [openItem, setOpenItem] = useState<string | undefined>(undefined);

  const faqItems = [
    {
      question: "Can I try NeamX for free?",
      answer: "We currently don't offer free credits to prevent spam. However, our Basic pack ($12) is designed to be a low-risk entry point to test the full power of our AI models.",
    },
    {
      question: "Do I own the copyright?",
      answer: "Yes. You own 100% of the commercial rights to every image you generate. You can use them for YouTube thumbnails, client work, or marketing materials without attribution.",
    },
    {
      question: "Do credits expire?",
      answer: "Credits are valid for 12 months from the date of purchase. If you buy more credits later, your total validity period refreshes.",
    },
    {
      question: "Is there a subscription?",
      answer: "No. NeamX uses a 'Pay-as-you-go' credit system. No monthly bills, no surprise charges. You only pay when you need more thumbnails.",
    },
    {
      question: "Can I get a refund?",
      answer: (
        <span>
          Yes, we offer refunds — but only for unused credits. Please check our refund policy at{' '}
          <Link href="/refund-policy" className="text-purple-400 hover:underline">
            refund policy.
          </Link>
        </span>
      ),
      seoAnswer: "Yes, we offer refunds — but only for unused credits. Please check our refund policy at /refund-policy."
    },
    {
      question: "How many credits does a thumbnail cost?",
      answer: "It usually costs between 2 to 4 credits per thumbnail, depending on the style and features you choose.",
    },
  ];

  // Schema for SEO
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqItems.map(item => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": typeof item.answer === 'string' ? item.answer : (item as any).seoAnswer
      }
    }))
  };

  return (
    <section className="w-full py-24 relative overflow-hidden text-white font-sans selection:bg-purple-500/30">

      {/* 1. Background Grid & Glows */}
      {/* <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" /> */}
      {/* <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[500px] h-[500px] bg-blue-900/20 rounded-full blur-[120px] pointer-events-none" /> */}

      {/* Inject JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">

          {/* LEFT COLUMN: Sticky Header */}
          <div className="lg:col-span-4">
            <div className="sticky top-24">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-purple-300 mb-6">
                <MessageCircle className="w-3 h-3" />
                <span>Support</span>
              </div>

              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6">
                FAQs
              </h2>

              <p className="text-gray-400 text-lg leading-relaxed mb-8">
                Everything you need to know about NeamX credits, licensing, and billing.
              </p>

              {/* Contact Card */}
              <div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10 backdrop-blur-sm">
                <h4 className="text-white font-semibold mb-2">Still have questions?</h4>
                <p className="text-sm text-gray-500 mb-4">Can't find the answer you're looking for? Please chat to our friendly team.</p>
                <a href="mailto:support@neamx.com">
                  <Button variant="outline" className="w-full border-white/10 bg-transparent hover:bg-white text-white hover:text-black transition-all">
                    <Mail className="w-4 h-4 mr-2" />
                    Contact Support
                  </Button>
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: The Accordion */}
          <div className="lg:col-span-8">
            <Accordion
              type="single"
              collapsible
              className="w-full space-y-4"
              onValueChange={setOpenItem}
            >
              {faqItems.map((item, index) => {
                const isOpen = openItem === `item-${index}`;

                return (
                  <AccordionItem
                    key={index}
                    value={`item-${index}`}
                    className="border-b border-white/10 px-0" // Minimalist border
                  >
                    <AccordionTrigger className="hover:no-underline py-6 group">
                      <div className="flex items-start text-left gap-4">
                        {/* Custom Icon: Rotates and changes color */}
                        <div className={`mt-1 transition-colors duration-300 ${isOpen ? 'text-purple-400' : 'text-gray-500 group-hover:text-gray-300'}`}>
                          {isOpen ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        </div>

                        {/* Question Text */}
                        <span className={`text-lg md:text-xl font-medium transition-all duration-300 ${isOpen
                          ? 'bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent' // Gradient Text when open
                          : 'text-gray-200 group-hover:text-white'
                          }`}>
                          {item.question}
                        </span>
                      </div>
                    </AccordionTrigger>

                    <AccordionContent className="pb-6 pl-9">
                      <div className="text-gray-400 text-base md:text-lg leading-relaxed max-w-3xl">
                        {item.answer}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faq;