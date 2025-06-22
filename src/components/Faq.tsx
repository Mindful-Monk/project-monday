import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Link from "next/link";

const Faq = () => {
  const faqItems = [
    {
      question: "Can I try NeamX for free?",
      answer:
        "We currently don’t offer free credits to prevent spam and misuse. But don’t worry — our one-time credit packs are affordable and perfect for getting started, with no commitments. Give them a try and experience the power of Neamx! 💫"
    },
    {
      question: "Do I own the copyright for the thumbnails?",
      answer:
        // "Yes, but only if you're on a paid subscription plan. Free users do not receive commercial rights or copyright ownership for generated thumbnails.",
      "Yes! You get full copyright and commercial rights for any thumbnails you create using purchased credits.",
    },
    {
      question: "Do you offer subscriptions?",
      answer:
        // "Yes. We offer three subscription plans - basic, plus, pro.",
      // "Yes. We offer both subscription plans and pay-as-you-go top-up credits — but you need to have an active subscription to buy extra credits.",
      "No subscriptions here! Just easy, one-time credit packs. Buy extra credits whenever you need — no commitments, no recurring payments. Simple and flexible!",
    },
    {
      question: "Do credits expire?",
      answer:
        // "Subscription credits expire at the end of each billing cycle.",
      // "Subscription credits expire at the end of each billing cycle. However, any additional top-up credits you purchase separately will never expire.",
      "Yes, but you’ve got plenty of time! Your credits are valid for a full year from the date of purchase.",
    },
    {
      question: "Can I get a refund?",
      answer: (
        <>
          {/* You can cancel your subscription anytime. Please click{" "} */}
          Yes, we offer refunds — but only for unused credits. Please click{" "}
          <Link href="/refund-policy" className="text-blue-800">
            here
          </Link>{" "}
          for our full refund policy.
        </>
      ),
    },
    {
      question: "Do I need design skills to use NeamX?",
      answer:
        "Not at all. NeamX is beginner-friendly and requires zero design experience.",
    },
    {
      question: "How many credits does one thumbnail cost?",
      answer:
        "It usually costs between 2 to 4 credits per thumbnail, depending on the style and features you choose.",
    },
  ];

  return (
    <div className="w-5/6 m-auto mt-10" >
      <Accordion type="single" collapsible className="space-y-4 m-auto md:w-1/2">
        {faqItems.map((item, index) => (
          <AccordionItem
            key={index}
            value={`item-${index}`}
            className="border-b border-zinc-800"
          >
            <AccordionTrigger className=" md:text-lg text-sm hover:no-underline">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="dark:text-zinc-400 text-zinc-700  md:text-base text-xs">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="text-center md:text-base text-xs md:mt-12 mt-4 dark:text-zinc-400 text-zinc-700">
        Have more question? Let us know at: {" "}
        <a href="mailto:support@neamx.com" className="text-blue-500 hover:text-blue-400">
          support@neamx.com
        </a>
      </div>
    </div>
  );
};

export default Faq;
