'use client'
import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Head from 'next/head';

const RefundPolicy = () => {
  // Structured data for SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Cancellation and Refund Policy - NeamX",
    "description": "Read NeamX's cancellation and refund policy. Understand eligibility, processes, and conditions for refunds.",
    "url": "https://neamx.com/refund-policy",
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
        <title>Cancellation and Refund Policy - NeamX</title>
        <meta name="description" content="Read NeamX's cancellation and refund policy. Understand eligibility, processes, and conditions for refunds." />
        <meta name="keywords" content="NeamX refund policy, cancellation policy, refund eligibility, disputes, chargebacks" />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />

        {/* Open Graph tags */}
        <meta property="og:title" content="Cancellation and Refund Policy - NeamX" />
        <meta property="og:description" content="Read NeamX's cancellation and refund policy. Understand eligibility, processes, and conditions for refunds." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://neamx.com/refund-policy" />
        <meta property="og:image" content="https://neamx.com/og-refund.png" />

        {/* Twitter Card tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Cancellation and Refund Policy - NeamX" />
        <meta name="twitter:description" content="Read NeamX's cancellation and refund policy. Understand eligibility, processes, and conditions for refunds." />
        <meta name="twitter:image" content="https://neamx.com/og-refund.png" />

        {/* Canonical URL */}
        <link rel="canonical" href="https://neamx.com/refund-policy" />

        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>

      <div className='min-h-screen bg-white dark:bg-black text-gray-900 dark:text-gray-100 font-sans'>
        <Header />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-32">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Cancellation and Refund Policy</h1>
          <p className="mb-12 text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800 pb-6">
            Last updated: June 1, 2025
          </p>

          <div className="prose prose-lg dark:prose-invert max-w-none space-y-10 text-gray-700 dark:text-gray-300">
            <section>
              <p className="leading-relaxed">
                At <strong>NeamX</strong>, we strive to ensure our users are satisfied with the services provided. Refunds are applicable only under specific conditions and are processed fairly and transparently. This policy applies to all NeamX services and purchases. Please read carefully before making any transactions.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">1. Refund Eligibility</h2>
              <p className="mb-4">Refunds are applicable only under specific conditions:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Service-related issues that cannot be resolved.</li>
                <li>Billing errors or duplicate charges.</li>
                <li>Cancellation within the first 30 days of service.</li>
                <li>Only unused credits are eligible for refunds.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">2. Cancellation Policy</h2>
              <p className="mb-4">
                You may cancel your usage of <strong>NeamX</strong> services at any time. Please note that cancellations do not automatically trigger refunds unless you have valid reasons as outlined in our refund eligibility criteria.
              </p>
              <p>
                <strong>Note:</strong> Cancellation requests must be submitted through our official support channels to ensure proper processing.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">3. Refund Process</h2>
              <p className="mb-4">To initiate a refund request, please follow these steps:</p>
              <ol className="list-decimal pl-5 space-y-4">
                <li>
                  <strong>Contact Support:</strong> Reach out to our support team at <a href="mailto:support@neamx.com" className="text-blue-600 dark:text-blue-400 hover:underline">support@neamx.com</a>.
                </li>
                <li>
                  <strong>Provide Information:</strong> Include your account email and detailed reasons for the refund request.
                </li>
                <li>
                  <strong>Processing Time:</strong> Approved refunds will be processed within 7–10 business days and returned to your original payment method.
                </li>
              </ol>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">4. Disputes and Chargebacks</h2>
              <p className="mb-4">
                If you dispute a charge or file a chargeback without first contacting our support team, your NeamX account may be temporarily suspended. We encourage resolving all concerns with us directly first.
              </p>
              <p>
                <strong>Important:</strong> Direct communication helps us resolve issues faster and maintain your account in good standing.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">5. Policy Changes</h2>
              <p>
                <strong>NeamX</strong> reserves the right to modify this Cancellation and Refund Policy at any time. Updates will be posted on this page, and we advise reviewing it periodically for any changes.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">6. Disclaimer</h2>
              <p>
                <strong>NeamX</strong> is not responsible for delays or failures caused by payment processors, banking institutions, or other third-party systems involved in the transaction process.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">7. Contact Us</h2>
              <p className="mb-4">
                If you have any questions about our refund policy, please contact us at:
              </p>
              <p>
                <strong>Email:</strong> <a href="mailto:support@neamx.com" className="text-blue-600 dark:text-blue-400 hover:underline">support@neamx.com</a>
              </p>
            </section>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default RefundPolicy;