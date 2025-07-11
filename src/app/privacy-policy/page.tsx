'use client'
import React, { useState } from 'react';
import { 
  Shield, 
  Lock, 
  Eye, 
  Database, 
  Cookie, 
  UserCheck, 
  Share2, 
  Mail, 
  Calendar,
  AlertCircle,
  FileText,
  CheckCircle
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Head from 'next/head';

const PrivacyPolicy = () => {
  const [activeSection, setActiveSection] = useState('');

  const sections = [
    { id: 'information-collection', title: 'Information We Collect', icon: Database },
    { id: 'information-usage', title: 'How We Use Your Information', icon: Eye },
    { id: 'data-security', title: 'Data Security', icon: Lock },
    { id: 'cookies-tracking', title: 'Cookies & Tracking', icon: Cookie },
    { id: 'your-rights', title: 'Your Rights', icon: UserCheck },
    { id: 'information-sharing', title: 'Information Sharing', icon: Share2 },
    { id: 'policy-updates', title: 'Policy Updates', icon: FileText }
  ];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(sectionId);
    }
  };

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

      <div className='relative pt-10'>
        <Header />
        
        <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300">
          
          {/* Animated Background Elements */}
          <div className="absolute top-0 left-1/4 hidden md:block w-96 h-96 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute hidden md:block bottom-0 right-1/4 w-80 h-80 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse delay-1000" />

          <main className="px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
            <div className="max-w-6xl mx-auto">
              
              <div className="grid lg:grid-cols-4 gap-8">
                
                {/* Table of Contents - Desktop Sidebar */}
                <aside className="lg:col-span-1" role="navigation" aria-label="Privacy policy sections">
                  <div className="sticky top-8">
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 lg:p-8 dark:border-blue-800 rounded-2xl p-6 shadow-sm border border-gray-200">
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Quick Navigation
                      </h2>
                      <nav className="space-y-2">
                        {sections.map((section) => {
                          const Icon = section.icon;
                          return (
                            <button
                              key={section.id}
                              onClick={() => scrollToSection(section.id)}
                              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-all duration-200 ${
                                activeSection === section.id
                                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 shadow-sm'
                                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                              }`}
                              aria-current={activeSection === section.id ? 'true' : 'false'}
                            >
                              <Icon className="w-4 h-4 flex-shrink-0" />
                              <span className="text-sm font-medium">{section.title}</span>
                            </button>
                          );
                        })}
                      </nav>
                    </div>
                  </div>
                </aside>

                {/* Main Content */}
                <div className="lg:col-span-3">
                  
                  {/* Header Section */}
                  <header className="from-blue-50 to-indigo-50 rounded-2xl p-6 lg:p-8 shadow-sm mb-8">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                          Privacy Policy
                        </h1>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4" />
                            <time dateTime="2025-06-01">Last updated: June 1, 2025</time>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <Shield className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-blue-800 dark:text-blue-200 text-sm">
                            <strong>Your Privacy Matters:</strong> This policy explains how NeamX collects, uses, and protects your information. We are committed to maintaining the highest standards of data protection.
                          </p>
                        </div>
                      </div>
                    </div>
                  </header>

                  {/* Introduction */}
                  <section className="mb-8">
                    <div className="prose prose-gray dark:prose-invert max-w-none">
                      <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                        This privacy policy explains how <strong className="text-gray-900 dark:text-white">NeamX</strong> collects, uses, and protects any information you provide when you use our website or services. We are committed to safeguarding your privacy and ensuring your data is handled responsibly.
                      </p>
                      <p className="text-gray-600 dark:text-gray-300 leading-relaxed mt-4">
                        <strong className="text-gray-900 dark:text-white">NeamX</strong> may update this policy occasionally by modifying this page. Please review it regularly to stay informed of any changes.
                      </p>
                    </div>
                  </section>

                  {/* Policy Content */}
                  <div className="space-y-8">
                    
                    {/* Section 1: Information We Collect */}
                    <section 
                      id="information-collection"
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                    >
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                          <Database className="w-5 h-5 text-blue-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                          Information We Collect
                        </h2>
                      </div>
                      
                      <div className="prose prose-gray dark:prose-invert max-w-none">
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                          We collect information to provide better services to our users. The types of information we collect include:
                        </p>
                        
                        <div className="space-y-4">
                          <div className="bg-white dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                              <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                              Personal Information
                            </h3>
                            <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                              <li className="flex items-start space-x-2">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span>Name and contact details (email address, phone number)</span>
                              </li>
                              <li className="flex items-start space-x-2">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span>Account credentials and profile information</span>
                              </li>
                              <li className="flex items-start space-x-2">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span>Payment and billing information</span>
                              </li>
                            </ul>
                          </div>
                          
                          <div className="bg-white dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                              <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                              Usage Information
                            </h3>
                            <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                              <li className="flex items-start space-x-2">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span>Browsing behavior and interaction with our services</span>
                              </li>
                              <li className="flex items-start space-x-2">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span>Device information and IP addresses</span>
                              </li>
                              <li className="flex items-start space-x-2">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span>Location data and preferences</span>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Section 2: How We Use Your Information */}
                    <section 
                      id="information-usage"
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                    >
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                          <Eye className="w-5 h-5 text-purple-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                          How We Use Your Information
                        </h2>
                      </div>
                      
                      <div className="prose prose-gray dark:prose-invert max-w-none">
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                          We use your information to provide, maintain, and improve our services, and to communicate with you. Specifically, we may use your data for:
                        </p>
                        
                        <div className="grid md:grid-cols-2 gap-4">
                          {[
                            {
                              title: "Service Delivery",
                              items: [
                                "Account management and authentication",
                                "Customer support and assistance",
                                "Transaction processing"
                              ]
                            },
                            {
                              title: "Service Improvement",
                              items: [
                                "Personalizing your experience",
                                "Analyzing usage patterns",
                                "Developing new features"
                              ]
                            },
                            {
                              title: "Communication",
                              items: [
                                "Service updates and notifications",
                                "Marketing and promotional offers",
                                "Important announcements"
                              ]
                            },
                            {
                              title: "Security & Legal",
                              items: [
                                "Fraud prevention and detection",
                                "Legal compliance",
                                "Terms of service enforcement"
                              ]
                            }
                          ].map((category, index) => (
                            <div key={index} className="bg-white dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                                {category.title}
                              </h3>
                              <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
                                {category.items.map((item, idx) => (
                                  <li key={idx} className="flex items-start space-x-2">
                                    <div className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>

                    {/* Section 3: Data Security */}
                    <section 
                      id="data-security"
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                    >
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                          <Lock className="w-5 h-5 text-green-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                          Data Security
                        </h2>
                      </div>
                      
                      <div className="prose prose-gray dark:prose-invert max-w-none">
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                          We prioritize your data security and have implemented appropriate technical and organizational measures to protect your information from unauthorized access, disclosure, alteration, or destruction.
                        </p>
                        
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mt-4">
                          <div className="flex items-start space-x-3">
                            <Shield className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <h3 className="font-semibold text-green-800 dark:text-green-200 mb-2">
                                Our Security Measures Include:
                              </h3>
                              <ul className="space-y-1 text-sm text-green-700 dark:text-green-300">
                                <li>• End-to-end encryption for sensitive data</li>
                                <li>• Regular security audits and assessments</li>
                                <li>• Secure data centers with 24/7 monitoring</li>
                                <li>• Strict access controls and authentication</li>
                                <li>• Compliance with industry security standards</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Section 4: Cookies and Tracking */}
                    <section 
                      id="cookies-tracking"
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                    >
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                          <Cookie className="w-5 h-5 text-orange-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                          Cookies and Tracking Technologies
                        </h2>
                      </div>
                      
                      <div className="prose prose-gray dark:prose-invert max-w-none">
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                          Our website uses cookies and similar technologies to enhance your experience, analyze traffic, and personalize content. Cookies are small data files stored on your device that help us understand how you use our services.
                        </p>
                        
                        <div className="space-y-4">
                          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                            <h3 className="font-semibold text-orange-800 dark:text-orange-200 mb-2">
                              Types of Cookies We Use:
                            </h3>
                            <div className="space-y-3 text-sm">
                              <div>
                                <span className="font-medium text-orange-700 dark:text-orange-300">Essential Cookies:</span>
                                <span className="text-orange-600 dark:text-orange-400"> Required for basic site functionality</span>
                              </div>
                              <div>
                                <span className="font-medium text-orange-700 dark:text-orange-300">Analytics Cookies:</span>
                                <span className="text-orange-600 dark:text-orange-400"> Help us understand user behavior</span>
                              </div>
                              <div>
                                <span className="font-medium text-orange-700 dark:text-orange-300">Marketing Cookies:</span>
                                <span className="text-orange-600 dark:text-orange-400"> Used to deliver relevant advertisements</span>
                              </div>
                            </div>
                          </div>
                          
                          <p className="text-gray-600 dark:text-gray-300">
                            You can control cookie preferences through your browser settings; however, disabling cookies may limit some features of our website.
                          </p>
                        </div>
                      </div>
                    </section>

                    {/* Section 5: Your Rights */}
                    <section 
                      id="your-rights"
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                    >
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/20 rounded-lg flex items-center justify-center">
                          <UserCheck className="w-5 h-5 text-indigo-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                          Managing Your Personal Information
                        </h2>
                      </div>
                      
                      <div className="prose prose-gray dark:prose-invert max-w-none">
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                          You have the right to:
                        </p>
                        
                        <div className="space-y-3">
                          {[
                            "Access and review your personal information",
                            "Update or correct inaccurate data",
                            "Request deletion of your data (right to be forgotten)",
                            "Opt out of marketing communications at any time",
                            "Request data portability",
                            "Object to certain types of processing"
                          ].map((right, index) => (
                            <div key={index} className="flex items-start space-x-3 p-3 bg-white dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
                              <CheckCircle className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-700 dark:text-gray-300">{right}</span>
                            </div>
                          ))}
                        </div>
                        
                        <div className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
                          <p className="text-indigo-800 dark:text-indigo-200 text-sm">
                            To exercise these rights or if you have any questions about your privacy, please contact us at{' '}
                            <a 
                              href="mailto:support@neamx.com" 
                              className="font-medium underline hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                            >
                              support@neamx.com
                            </a>
                          </p>
                        </div>
                      </div>
                    </section>

                    {/* Section 6: Information Sharing */}
                    <section 
                      id="information-sharing"
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                    >
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                          <Share2 className="w-5 h-5 text-red-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                          Sharing Your Information
                        </h2>
                      </div>
                      
                      <div className="prose prose-gray dark:prose-invert max-w-none">
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                          We do not sell, trade, or lease your personal information to third parties without your consent. We may share your data with trusted service providers to help operate our business, under strict confidentiality agreements.
                        </p>
                        
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mt-4">
                          <div className="flex items-start space-x-3">
                            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-red-800 dark:text-red-200 text-sm">
                                <strong>Important:</strong> We may disclose your information if required by law, court order, or to protect the rights, property, or safety of NeamX, our users, or others.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Section 7: Policy Updates */}
                    <section 
                      id="policy-updates"
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                    >
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-gray-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                          Policy Updates
                        </h2>
                      </div>
                      
                      <div className="prose prose-gray dark:prose-invert max-w-none">
                        <p className="text-gray-600 dark:text-gray-300">
                          <strong className="text-gray-900 dark:text-white">NeamX</strong> reserves the right to modify this Privacy Policy at any time. Updates will be posted on this page with the revised date. We encourage you to review this policy periodically to stay informed about how we protect your information.
                        </p>
                        
                        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            For significant changes, we will notify you via email or through a prominent notice on our website before the changes take effect.
                          </p>
                        </div>
                      </div>
                    </section>
                  </div>

                  {/* Contact CTA */}
                  <div className="mt-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl p-6 lg:p-8 text-white">
                    <div className="flex flex-col lg:flex-row items-center justify-between space-y-4 lg:space-y-0">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center flex-shrink-0">
                          <Mail className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold mb-1">
                            Have Privacy Questions?
                          </h3>
                          <p className="text-blue-100 text-sm">
                            Our privacy team is here to help you understand your rights and our practices.
                          </p>
                        </div>
                      </div>
                      <a
                        href="mailto:support@neamx.com"
                        className="bg-white hover:bg-gray-50 text-blue-600 px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        aria-label="Contact privacy support"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Contact Privacy Team</span>
                      </a>
                    </div>
                  </div>

                  {/* Trust Badges */}
                  <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { icon: Shield, text: "SSL Secured", color: "green" },
                      { icon: Lock, text: "Data Encrypted", color: "blue" },
                      { icon: CheckCircle, text: "GDPR Compliant", color: "purple" },
                      { icon: UserCheck, text: "Privacy First", color: "indigo" }
                    ].map((badge, index) => {
                      const Icon = badge.icon;
                      return (
                        <div key={index} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
                          <Icon className={`w-8 h-8 mx-auto mb-2 text-${badge.color}-500`} />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{badge.text}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Footer Agreement */}
                  <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <div className="rounded-lg p-4">
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        By using NeamX, you agree to the collection and use of information in accordance with this policy. For further questions or assistance, contact us at{' '}
                        <a 
                          href="mailto:support@neamx.com" 
                          className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 underline transition-colors"
                        >
                          support@neamx.com
                        </a>
                        .
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>

          <Footer />
        </div>
      </div>
    </>
  );
};

export default PrivacyPolicy;