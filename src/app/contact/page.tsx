// app/contact/page.tsx

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Contact Us - NeamX",
  description:
    "Have questions or need help? Reach out to the NeamX team for support, feedback, or general inquiries.",
};

const ContactPage = () => {
  return (
    <div className="px-6 md:px-20 lg:px-32 flex flex-col items-center pb-16 pt-5 space-y-16">
      <Header />

      <section className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold">Contact Us</h1>
        <p className="text-gray-400 text-lg">
          We're here to help. Whether it's a question, bug, or feedback — drop
          us a message.
        </p>
      </section>

      <section className="max-w-3xl mx-auto space-y-8">
        <div className="bg-[#161616] p-6 rounded-2xl space-y-4">
          <h2 className="text-2xl font-semibold">Reach Us Directly</h2>
          <p className="text-gray-400">
            For general inquiries, support, or feedback, feel free to email us.
            {/* We typically respond within 5–6 hours. */}
          </p>
          <p className="text-blue-500 text-lg font-medium">
            <a href="mailto:support@neamx.com" className="underline">
              support@neamx.com
            </a>
          </p>
        </div>

        {/* Optional Troubleshooting Section */}
        
        <div className="bg-[#161616] p-6 rounded-2xl space-y-4">
          <h2 className="text-2xl font-semibold">Reporting Payment Issues</h2>
          <ul className="list-disc list-inside text-gray-400 space-y-2">
            <li>Briefly describe the issue you're facing</li>
            <li>Include the email ID used on NeamX</li>
            <li>Attach a screenshot of your payment receipt (if applicable)</li>
          </ul>
        </div>
       

        <div className="text-sm text-gray-500 text-center pt-6 border-t border-[#1e1e1e]">
          <p>
            Please avoid sharing sensitive personal data unless it's essential
            for resolving your issue.
          </p>
        </div>
      </section>
      <Footer/>
    </div>
  );
};

export default ContactPage;
