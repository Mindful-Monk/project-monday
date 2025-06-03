
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import React from "react";

const PrivacyPolicy = () => {
  return (
    <div className="py-4">
      <Header />
      <div className="px-6 md:px-20 lg:px-32 flex flex-col pb-16 pt-5 mt-10 space-y-16">

      <header className="border-b pb-4 mb-6">
        <h1 className="text-3xl font-bold">Privacy Policy</h1>
        <p className="text-sm text-gray-600">Last updated on June 1, 2025</p>
      </header>

      <section className="space-y-4">
        <p>
          This privacy policy explains how <strong>Neamx</strong> collects, uses, and protects any information you provide when you use our website or services. We are committed to safeguarding your privacy and ensuring your data is handled responsibly.
        </p>
        <p>
          <strong>Neamx</strong> may update this policy occasionally by modifying this page. Please review it regularly to stay informed of any changes.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Information We Collect</h2>
        <ul className="list-disc list-inside space-y-2 mt-3">
          <li>Personal identifiers such as name and contact details (email, phone number)</li>
          <li>Demographic information including location and preferences</li>
          <li>Usage data such as browsing behavior and interaction with our services</li>
          <li>Other information relevant to improving customer experience and marketing</li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">How We Use Your Information</h2>
        <p className="mt-3">
          We use your information to provide, maintain, and improve our services, and to communicate with you. Specifically, we may use your data for:
        </p>
        <ul className="list-disc list-inside space-y-2 mt-3">
          <li>Account management and customer support</li>
          <li>Personalizing your experience on our platform</li>
          <li>Sending updates, newsletters, and promotional offers</li>
          <li>Conducting market research and analysis</li>
          <li>Ensuring security and fraud prevention</li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Data Security</h2>
        <p className="mt-3">
          We prioritize your data security and have implemented appropriate technical and organizational measures to protect your information from unauthorized access, disclosure, alteration, or destruction.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Cookies and Tracking Technologies</h2>
        <p className="mt-3">
          Our website uses cookies and similar technologies to enhance your experience, analyze traffic, and personalize content. Cookies are small data files stored on your device that help us understand how you use our services.
        </p>
        <p>
          You can control cookie preferences through your browser settings; however, disabling cookies may limit some features of our website.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Managing Your Personal Information</h2>
        <p className="mt-3">
          You have the right to:
        </p>
        <ul className="list-disc list-inside space-y-2 mt-3">
          <li>Access and update your personal information</li>
          <li>Opt out of marketing communications at any time</li>
          <li>Request deletion or restriction of your data where applicable</li>
        </ul>
        <p className="mt-3">
          To exercise these rights or if you have any questions about your privacy, please contact us at <a href="mailto:support@neamx.com" className="text-blue-600">support@neamx.com</a>.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Sharing Your Information</h2>
        <p className="mt-3">
          We do not sell, trade, or lease your personal information to third parties without your consent. We may share your data with trusted service providers to help operate our business, under strict confidentiality agreements.
        </p>
      </section>

      </div>
      {/* <Footer/> */}
    </div>
  );
};

export default PrivacyPolicy;
