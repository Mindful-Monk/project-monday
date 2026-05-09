'use client'
import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Head from 'next/head';

const TermsAndConditions = () => {
  // Structured data for SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Terms and Conditions - NeamX",
    "description": "Read NeamX's terms and conditions. Understand the rules, regulations, and guidelines for using our services.",
    "url": "https://neamx.com/terms-and-conditions",
    "datePublished": "2025-06-01",
    "dateModified": "2025-06-01",
    "publisher": {
      "@type": "Organization",
      "name": "NeamX",
      "logo": {
        "@type": "ImageObject",
        "url": "https://neamx.com/logo.png"
      }
    }
  };

  return (
    <>
      <Head>
        <title>Terms and Conditions - NeamX</title>
        <meta name="description" content="Read NeamX's terms and conditions. Understand the rules, regulations, and guidelines for using our services." />
        <meta name="keywords" content="NeamX terms and conditions, terms of service, user agreement, legal, liability, intellectual property" />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />

        {/* Open Graph tags */}
        <meta property="og:title" content="Terms and Conditions - NeamX" />
        <meta property="og:description" content="Read NeamX's terms and conditions. Understand the rules, regulations, and guidelines for using our services." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://neamx.com/terms-and-conditions" />
        <meta property="og:image" content="https://neamx.com/og-terms.png" />

        {/* Twitter Card tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Terms and Conditions - NeamX" />
        <meta name="twitter:description" content="Read NeamX's terms and conditions. Understand the rules, regulations, and guidelines for using our services." />
        <meta name="twitter:image" content="https://neamx.com/og-terms.png" />

        {/* Canonical URL */}
        <link rel="canonical" href="https://neamx.com/terms-and-conditions" />

        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>

      <div className='min-h-screen bg-white dark:bg-black text-gray-900 dark:text-gray-100 font-sans'>
        <Header />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-32">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Terms and Conditions</h1>
          <p className="mb-12 text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800 pb-6">
            Last updated: June 1, 2025
          </p>

          <div className="prose prose-lg dark:prose-invert max-w-none space-y-10 text-gray-700 dark:text-gray-300">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">1. Acceptance of Terms</h2>
              <p className="mb-4">
                Welcome to the Terms of Service (these "Terms") for the website <a href="https://neamx.com" className="text-blue-600 dark:text-blue-400 hover:underline">https://neamx.com</a> (the "Website") operated by <strong>NeamX</strong> ("Company", "we", "us"). The Website, including all content, features, and services available through it, are collectively referred to as the "Services".
              </p>
              <p>
                The terms "you", "your", "user", and "visitor" refer to anyone accessing or using our Services. By using NeamX, you acknowledge that you have read, understood, and agree to be bound by these Terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">2. Use of Services</h2>
              <p className="mb-4">Your use of <strong>NeamX</strong> is governed by the following conditions:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>The content on this website is subject to change without prior notice.</li>
                <li>We do not guarantee the accuracy or completeness of the materials offered on NeamX.</li>
                <li>Use of any information or tools from NeamX is entirely at your own risk.</li>
                <li>It is your responsibility to ensure that any Services or outputs meet your specific needs.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">3. Intellectual Property</h2>
              <p className="mb-4">
                All content, design, and visuals on the platform are owned by or licensed to <strong>NeamX</strong>. This includes but is not limited to:
              </p>
              <ul className="list-disc pl-5 space-y-2 mb-4">
                <li>Text content, graphics, logos, and images.</li>
                <li>Software, code, and technical implementations.</li>
                <li>User interface designs and layouts.</li>
              </ul>
              <p>
                Unauthorized reproduction is prohibited and may result in legal action. All trademarks reproduced on this website, which are not the property of or licensed to NeamX, are acknowledged accordingly.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">4. Third-Party Links</h2>
              <p className="mb-4">
                Our website may include links to third-party sites. These are provided for convenience and do not imply endorsement.
              </p>
              <p>
                <strong>Disclaimer:</strong> We are not responsible for content on external websites. Please review their terms and privacy policies before use.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">5. Limitations of Liability</h2>
              <p className="mb-4">
                <strong>NeamX</strong> expressly excludes liability for any inaccuracies or errors to the fullest extent permitted by law. Additionally:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>We are not liable for failed transactions due to cardholder banking limits.</li>
                <li>We are not responsible for authorization issues with the acquiring bank.</li>
                <li>We disclaim liability for any indirect or consequential damages.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">6. Prohibited Uses</h2>
              <p className="mb-4">
                Any misuse of our platform may result in legal claims and/or criminal prosecution. You are prohibited from:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Using the service for any unlawful purpose or to solicit others to perform unlawful acts.</li>
                <li>Attempting to gain unauthorized access to any portion of the service.</li>
                <li>Interfering with or disrupting the service or servers connected to the service.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">7. Dispute Resolution</h2>
              <p className="mb-4">
                All disputes arising out of or in connection with your use of <strong>NeamX</strong> are subject to the jurisdiction of the courts of India.
              </p>
              <p>
                <strong>Governing Law:</strong> These Terms shall be governed by and construed in accordance with the laws of India.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">8. Contact Information</h2>
              <p className="mb-4">
                If you have any questions about these Terms and Conditions, please contact us at:
              </p>
              <p className="mb-2">
                <strong>Email:</strong> <a href="mailto:support@neamx.com" className="text-blue-600 dark:text-blue-400 hover:underline">support@neamx.com</a>
              </p>
              <p>
                <strong>Website:</strong> <a href="https://neamx.com" className="text-blue-600 dark:text-blue-400 hover:underline">https://neamx.com</a>
              </p>
            </section>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default TermsAndConditions;