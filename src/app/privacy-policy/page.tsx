'use client'
import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Head from 'next/head';

const PrivacyPolicy = () => {
  // Structured data for SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Privacy Policy - NeamX",
    "description": "Learn how NeamX collects, uses, and protects your personal information. Our comprehensive privacy policy ensures transparency and data security.",
    "url": "https://neamx.com/privacy-policy",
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
        <title>Privacy Policy - NeamX | Data Protection & Security</title>
        <meta name="description" content="Learn how NeamX collects, uses, and protects your personal information. Our comprehensive privacy policy ensures transparency and data security." />
        <meta name="keywords" content="NeamX privacy policy, data protection, personal information, cookies, data security, user rights" />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />

        {/* Open Graph tags */}
        <meta property="og:title" content="Privacy Policy - NeamX" />
        <meta property="og:description" content="Learn how NeamX protects your privacy and handles your personal information securely." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://neamx.com/privacy-policy" />
        <meta property="og:image" content="https://neamx.com/og-privacy.png" />

        {/* Twitter Card tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Privacy Policy - NeamX" />
        <meta name="twitter:description" content="Learn how NeamX protects your privacy and handles your personal information securely." />
        <meta name="twitter:image" content="https://neamx.com/og-privacy.png" />

        {/* Canonical URL */}
        <link rel="canonical" href="https://neamx.com/privacy-policy" />

        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>

      <div className='min-h-screen bg-white dark:bg-black text-gray-900 dark:text-gray-100 font-sans'>
        <Header />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-32">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Privacy Policy</h1>
          <p className="mb-12 text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800 pb-6">
            Last updated: June 1, 2025
          </p>

          <div className="prose prose-lg dark:prose-invert max-w-none space-y-10 text-gray-700 dark:text-gray-300">
            <section>
              <p className="leading-relaxed">
                This privacy policy explains how <strong>NeamX</strong> collects, uses, and protects any information you provide when you use our website or services. We are committed to safeguarding your privacy and ensuring your data is handled responsibly.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">1. Information We Collect</h2>
              <p className="mb-4">We collect information to provide better services to our users. The types of information we collect include:</p>

              <div className="ml-4 mb-4">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Personal Information</h3>
                <ul className="list-disc pl-5 space-y-1 mb-4">
                  <li>Name and contact details (email address, phone number)</li>
                  <li>Account credentials and profile information</li>
                  <li>Payment and billing information</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Usage Information</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Browsing behavior and interaction with our services</li>
                  <li>Device information and IP addresses</li>
                  <li>Location data and preferences</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">2. How We Use Your Information</h2>
              <p className="mb-4">We use your information to provide, maintain, and improve our services, and to communicate with you. Specifically, we may use your data for:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Service Delivery:</strong> Account management, authentication, customer support, and transaction processing.</li>
                <li><strong>Service Improvement:</strong> Personalizing your experience, analyzing usage patterns, and developing new features.</li>
                <li><strong>Communication:</strong> Service updates, notifications, marketing, and promotional offers.</li>
                <li><strong>Security & Legal:</strong> Fraud prevention, legal compliance, and enforcing our terms of service.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">3. Data Security</h2>
              <p>
                We prioritize your data security and have implemented appropriate technical and organizational measures to protect your information from unauthorized access, disclosure, alteration, or destruction. Our measures include end-to-end encryption for sensitive data, regular security audits, secure data centers, and strict access controls.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">4. Cookies and Tracking Technologies</h2>
              <p>
                Our website uses cookies and similar technologies to enhance your experience, analyze traffic, and personalize content. Cookies are small data files stored on your device. We use essential cookies for site functionality, analytics cookies to understand user behavior, and marketing cookies for relevant advertisements. You can control cookie preferences through your browser settings.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">5. Managing Your Personal Information</h2>
              <p className="mb-4">You have the right to:</p>
              <ul className="list-disc pl-5 space-y-1 mb-4">
                <li>Access and review your personal information</li>
                <li>Update or correct inaccurate data</li>
                <li>Request deletion of your data (right to be forgotten)</li>
                <li>Opt out of marketing communications at any time</li>
                <li>Request data portability</li>
              </ul>
              <p>
                To exercise these rights, please contact us at <a href="mailto:support@neamx.com" className="text-blue-600 dark:text-blue-400 hover:underline">support@neamx.com</a>.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">6. Sharing Your Information</h2>
              <p>
                We do not sell, trade, or lease your personal information to third parties without your consent. We may share your data with trusted service providers to help operate our business, under strict confidentiality agreements. We may also disclose your information if required by law, court order, or to protect the rights, property, or safety of NeamX, our users, or others.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">7. Children's Privacy</h2>
              <p>
                Our services are not intended for individuals under the age of 13. We do not knowingly collect personal information from children under 13. If we become aware that we have collected personal information from a child under 13, we will take steps to delete such information.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">8. International Data Transfers</h2>
              <p>
                Your information, including personal data, may be transferred to — and maintained on — computers located outside of your state, province, country, or other governmental jurisdiction where the data protection laws may differ than those from your jurisdiction. By using our service, you consent to this transfer.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">9. Policy Updates</h2>
              <p>
                NeamX reserves the right to modify this Privacy Policy at any time. Updates will be posted on this page with the revised date. For significant changes, we will notify you via email or through a prominent notice on our website.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">10. Contact Us</h2>
              <p className="mb-4">
                If you have any questions about this Privacy Policy, please contact us at:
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

export default PrivacyPolicy;