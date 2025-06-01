
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import React from "react";

const TermsAndConditions = () => {
  return (
    <div className="px-6 md:px-20 lg:px-32 flex flex-col items-center pb-16 pt-5 space-y-16">
      <Header />

      <header className="text-center space-y-2 border-b border-[#1e1e1e] pb-6">
        <h1 className="text-4xl font-bold text-white">Terms and Conditions</h1>
        <p className="text-sm text-gray-500">Last updated on June 1, 2025</p>
      </header>

      <section className="max-w-3xl mx-auto space-y-6 text-[15px] leading-relaxed">
        <p>
          Welcome to the Terms of Service (these “Terms”) for the website{" "}
          <a href="https://neamx.com" className="text-blue-500 underline">
            https://neamx.com
          </a>{" "}
          (the “Website”) operated by NeamX (“Company”, “we”, “us”). The Website,
          including all content, features, and services available through it,
          are collectively referred to as the “Services”. The terms "you",
          "your", "user", and "visitor" refer to anyone accessing or using our
          Services.
        </p>

        <p>Your use of NeamX is governed by the following Terms and Conditions:</p>

        <ul className="list-disc list-inside space-y-3 text-gray-400">
          <li>
            The content on this website is subject to change without prior notice.
          </li>
          <li>
            We do not guarantee the accuracy or completeness of the materials
            offered on NeamX. You acknowledge that such materials may contain
            errors, and we expressly exclude liability for any such inaccuracies
            to the fullest extent permitted by law.
          </li>
          <li>
            Use of any information or tools from NeamX is entirely at your own
            risk. It is your responsibility to ensure that any Services or
            outputs meet your specific needs.
          </li>
          <li>
            All content, design, and visuals on the platform are owned by or
            licensed to NeamX. Unauthorized reproduction is prohibited and may
            result in legal action.
          </li>
          <li>
            All trademarks reproduced on this website, which are not the property
            of or licensed to NeamX, are acknowledged accordingly.
          </li>
          <li>
            Any misuse of our platform may result in legal claims and/or criminal
            prosecution.
          </li>
          <li>
            Our website may include links to third-party sites. These are provided
            for convenience and do not imply endorsement. We are not responsible
            for content on those external websites.
          </li>
          <li>
            All disputes arising out of or in connection with your use of NeamX
            are subject to the jurisdiction of the courts of India.
          </li>
          <li>
            We are not liable for failed transactions due to cardholder banking
            limits or authorization issues with the acquiring bank.
          </li>
        </ul>
      </section>

      <footer className="border-t border-[#1e1e1e] pt-6 text-center text-sm text-gray-500">
        <p>
          By using this website, you agree to these Terms and Conditions. If you
          have any questions, please contact us at{" "}
          <a href="mailto:support@neamx.com" className="text-blue-500 underline">
            support@neamx.com
          </a>
        </p>
      </footer>

      <Footer/>
    </div>
  );
};

export default TermsAndConditions;
