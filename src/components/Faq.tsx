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
        "Absolutely! Get a 2-day free trial — no charges until it ends. Start instantly."
    },
    {
      question: "Do I own the copyright for the thumbnails?",
      answer:
        "Yes, but only if you're on a paid subscription plan. Free users do not receive commercial rights or copyright ownership for generated thumbnails.",
      // "Yes, you receive full commercial rights and copyright ownership for the generated thumbnails.",
    },
    {
      question: "Do yearly plans receive all their credits at once?",
      answer: "Yes! Subscribers to yearly plans get their full credit amount instantly when they subscribe.",

    },
    {
      question: "Do you offer subscriptions?",
      answer:
        "Yes. We offer three subscription plans - basic, plus, pro.",
      // "Yes. We offer both subscription plans and pay-as-you-go top-up credits — but you need to have an active subscription to buy extra credits.",
      // "Currently, we offer pay-as-you-go credits. You can purchase extra credits anytime without committing to a subscription or recurring payments.",
    },
    {
      question: "Do credits expire?",
      answer:
        "Subscription credits expire at the end of each billing cycle.",
      // "Subscription credits expire at the end of each billing cycle. However, any additional top-up credits you purchase separately will never expire.",
      // "No extra credits purchased will never expire.",
    },
    {
      question: "Can I get a refund?",
      answer: (
        <>
          Yes, we offer refunds — but only for unused credits. You can also cancel your subscription anytime. Please click{" "}
          {/* Yes, we offer refunds — but only for unused credits. Please click{" "} */}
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
            <AccordionContent className="text-zinc-400  md:text-base text-xs">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="text-center md:text-base text-xs md:mt-12 mt-4 text-zinc-400">
        Have more question? Let us know at: {" "}
        <a href="mailto:support@neamx.com" className="text-blue-500 hover:text-blue-400">
          support@neamx.com
        </a>
      </div>
    </div>
  );
};

export default Faq;
