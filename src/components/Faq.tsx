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
      question: "Will I get copyright?",
      answer:
        "No, you will not receive copyright for thumbnails created using Ni3, regardless of whether you are a paid or free user.",
    },
    {
      question: "Can I get free credits?",
      answer:
        "To prevent abuse and spam, we are not providing free credits or access at this time. However, we strive to offer high-quality service, and you can explore our plans to get started."
    },
    {
      question: "Do you have a subscription model?",
      answer:
        "Not at this time. Currently, we offer credit-based plans that operate on a pay-as-you-go model. However, we may introduce subscription plans in the future.",
    },
    {
      question: "Do unused credits expire?",
      answer: "No, your credits will never expire.",
    },
    {
      question: "Can I get a refund?",
      answer:(<>
      Yes, we do offer refunds. Please click <Link href="/refund-policy" className="text-blue-800" >here</Link> for more details on our refund process and eligibility criteria.
      </>)
    },
    {
      question: "Do I need any design experience to use Ni3?",
      answer:
        "Not at all. Ni3 is designed for anyone to use, even if you have no prior design experience.",
    },
    {
      question: "How many credits does it cost to create a thumbnail?",
      answer: "It costs 2 credits to create a thumbnail.",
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
