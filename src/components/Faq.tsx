import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Link from "next/link";
import { ArrowRight, MessageCircle, Shield, Sparkles } from "lucide-react";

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
      answer: (
        <>
          Yes, we offer refunds — but only for unused credits. Please click{" "}
          <Link href="/refund-policy" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 underline underline-offset-2 transition-colors duration-200">
            here
          </Link>{" "}
          for our full refund policy.
        </>
      ),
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

  return (
    <section
      className="w-full py-16 sm:py-20 lg:py-24 relative overflow-hidden"
      itemScope
      itemType="https://schema.org/FAQPage"
    >
      {/* Background Elements */}
      {/* <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-transparent to-purple-50/30 dark:from-blue-950/20 dark:via-transparent dark:to-purple-950/20"></div>
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400/10 dark:bg-blue-500/5 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-400/10 dark:bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
       */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Section */}
        <div className="text-center mb-12 sm:mb-16 lg:mb-20">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-6 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-sm border border-white/20 dark:border-white/10">
            <MessageCircle className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-200 dark:to-white bg-clip-text text-transparent mb-4 sm:mb-6">
            Your Questions, Answered
          </h2>

          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Find quick and clear answers to common questions about Neamx.
          </p>
        </div>

        {/* FAQ Content */}
        <div className="max-w-4xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqItems.map((item, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="group relative overflow-hidden rounded-2xl border-0 bg-white/60 dark:bg-gray-900/60 backdrop-blur-lg shadow-lg hover:shadow-xl transition-all duration-300"
                itemScope
                itemType="https://schema.org/Question"
              >
                {/* Glassmorphism Border */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/20 via-white/10 to-white/20 dark:from-white/10 dark:via-white/5 dark:to-white/10 p-[1px]">
                  <div className="w-full h-full rounded-2xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl"></div>
                </div>

                <div className="relative z-10">
                  <AccordionTrigger
                    className="px-6 sm:px-8 py-6 sm:py-8 text-left hover:no-underline group-hover:bg-white/40 dark:group-hover:bg-gray-800/40 transition-all duration-300 rounded-t-2xl"
                    itemProp="name"
                  >
                    <div className="flex items-start gap-4 w-full">
                      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mt-1">
                        <div className="w-2 h-2 rounded-full bg-blue-500 dark:bg-blue-400"></div>
                      </div>
                      <span className="text-base sm:text-lg lg:text-xl font-semibold text-gray-900 dark:text-white text-left leading-tight">
                        {item.question}
                      </span>
                    </div>
                  </AccordionTrigger>

                  <AccordionContent
                    className="px-6 sm:px-8 pb-6 sm:pb-8 text-gray-700 dark:text-gray-300 text-sm sm:text-base lg:text-lg leading-relaxed"
                    itemScope
                    itemType="https://schema.org/Answer"
                  >
                    <div className="pl-12 border-l-2 border-blue-200 dark:border-blue-800 ml-4" itemProp="text">
                      {item.answer}
                    </div>
                  </AccordionContent>
                </div>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Contact Section */}
          <div className="mt-16 sm:mt-20 text-center">
            <div className="relative group">
              {/* Background Blur */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-blue-500/10 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300"></div>

              <div className="relative bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-white/10 p-8 sm:p-10 lg:p-12 shadow-xl">
                <div className="flex items-center justify-center mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  Still have questions?
                </h3>

                <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 mb-6 max-w-lg mx-auto">
                  Our support team is here to help you succeed with NeamX. Get in touch anytime!
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
                  <a
                    href="mailto:support@neamx.com"
                    className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                  >
                    <MessageCircle className="w-5 h-5" />
                    support@neamx.com
                  </a>

                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <Sparkles className="w-4 h-4" />
                    <span>Usually responds within 2 hours</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Bottom CTA Section */}
        <div className="text-center mt-24 pt-16  md:mx-20 border-gray-200/50 dark:border-slate-700/50">
          <div className="relative overflow-hidden rounded-3xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-lg border border-white/30 dark:border-slate-700/30 p-12 px-4 lg:p-16 shadow-2xl">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-indigo-500/10 dark:from-purple-400/10 dark:via-blue-400/10 dark:to-indigo-400/10" />

            <div className="relative z-10">
              <h3 className="text-xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                Ready to Create Viral Thumbnails?
              </h3>
              <p className="md:text-xl  text-gray-700 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
                Join thousands of creators who've transformed their content with NeamX AI
              </p>
              <div className="text-center mt-12">
                <a href="/dashboard">
                  <button className="group bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-4 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                    <span className="flex items-center justify-center gap-2">
                      <Sparkles className="w-5 h-5 animate-pulse" />
                      Start Creating Thumbnails
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faq;