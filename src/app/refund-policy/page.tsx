'use client'
import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Clock, 
  Shield, 
  AlertCircle, 
  CheckCircle, 
  Mail, 
  FileText,
  ChevronRight,
  Calendar
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const RefundPolicy = () => {
  const [activeSection, setActiveSection] = useState('');

  const sections = [
    { id: 'refund-eligibility', title: 'Refund Eligibility', icon: CheckCircle },
    { id: 'cancellation-policy', title: 'Cancellation Policy', icon: AlertCircle },
    { id: 'refund-process', title: 'Refund Process', icon: Clock },
    { id: 'disputes-chargebacks', title: 'Disputes and Chargebacks', icon: Shield },
    { id: 'policy-changes', title: 'Policy Changes', icon: FileText },
    { id: 'disclaimer', title: 'Disclaimer', icon: AlertCircle }
  ];

  const scrollToSection = (sectionId:any) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(sectionId);
    }
  };

  return (
    <div className='relative pt-10'>
      <Header />

      
    <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300">

      {/* Animated Background Elements */}
      <div className="absolute top-0 left-1/4  hidden md:block w-96 h-96 bg-gradient-to-r from-purple-400/20 to-blue-400/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute hidden md:block bottom-0 right-1/4 w-80 h-80 bg-gradient-to-r from-pink-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000" />

      
      <main className="px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="max-w-6xl mx-auto">

          <div className="grid lg:grid-cols-4 gap-8">
            
            {/* Table of Contents - Desktop Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-8">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 lg:p-8  dark:border-blue-800 rounded-2xl p-6 shadow-sm border border-gray-200 ">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Table of Contents
                  </h2>
                  <nav className="space-y-2">
                    {sections.map((section) => {
                      const Icon = section.icon;
                      return (
                        <button
                          key={section.id}
                          onClick={() => scrollToSection(section.id)}
                          className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors duration-200 ${
                            activeSection === section.id
                              ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                        >
                          <Icon className="w-4 h-4 flex-shrink-0" />
                          <span className="text-sm">{section.title}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              
              {/* Header Section */}
              <div className=" from-blue-50 to-indigo-50  rounded-2xl p-6 lg:p-8 shadow-sm  mb-8">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                      Cancellation and Refund Policy
                    </h1>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4" />
                        <span>Last updated: June 1, 2025</span>
                      </div>
                      {/* <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4" />
                        <span>5 min read</span>
                      </div> */}
                    </div>
                  </div>
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-blue-800 dark:text-blue-200 text-sm">
                        <strong>Important:</strong> This policy applies to all NeamX services and purchases. Please read carefully before making any transactions.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Policy Content */}
              <div className="space-y-8">
                
                {/* Section 1: Refund Eligibility */}
                <section 
                  id="refund-eligibility"
                  className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800  shadow-sm "
                >
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      1. Refund Eligibility
                    </h2>
                  </div>
                  
                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                      At <strong className="text-gray-900 dark:text-white">NeamX</strong>, we strive to ensure our users are satisfied with the services provided. Refunds are applicable only under specific conditions and are processed fairly and transparently.
                    </p>
                    
                    <div className=" rounded-lg p-4 mt-4">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Refund Conditions:</h3>
                      <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                        <li className="flex items-start space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span>Service-related issues that cannot be resolved</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span>Billing errors or duplicate charges</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span>Cancellation within the first 30 days of service</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span>Only unused credits are eligible for refunds</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </section>

                {/* Section 2: Cancellation Policy */}
                <section 
                  id="cancellation-policy"
                  className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm "
                >
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-orange-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      2. Cancellation Policy
                    </h2>
                  </div>
                  
                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                      You may cancel your usage of <strong className="text-gray-900 dark:text-white">NeamX</strong> services at any time. Please note that cancellations do not automatically trigger refunds unless you have valid reasons as outlined in our refund eligibility criteria.
                    </p>
                    
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mt-4">
                      <div className="flex items-start space-x-3">
                        <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-amber-800 dark:text-amber-200 text-sm">
                            <strong>Note:</strong> Cancellation requests must be submitted through our official support channels to ensure proper processing.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Section 3: Refund Process */}
                <section 
                  id="refund-process"
                  className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                >
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <Clock className="w-5 h-5 text-blue-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      3. Refund Process
                    </h2>
                  </div>
                  
                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                      To initiate a refund request, please follow these steps:
                    </p>
                    
                    <div className="space-y-4">
                      <div className="flex items-start space-x-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
                          1
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">Contact Support</h3>
                          <p className="text-gray-600 dark:text-gray-300 text-sm">
                            Reach out to our support team at{' '}
                            <a 
                              href="mailto:support@neamx.com" 
                              className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 underline"
                            >
                              support@neamx.com
                            </a>
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
                          2
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">Provide Information</h3>
                          <p className="text-gray-600 dark:text-gray-300 text-sm">
                            Include your account email and detailed reasons for the refund request.
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
                          3
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">Processing Time</h3>
                          <p className="text-gray-600 dark:text-gray-300 text-sm">
                            Approved refunds will be processed within 7–10 business days and returned to your original payment method.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Section 4: Disputes and Chargebacks */}
                <section 
                  id="disputes-chargebacks"
                  className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 lg:p-8 shadow-sm "
                >
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                      <Shield className="w-5 h-5 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      4. Disputes and Chargebacks
                    </h2>
                  </div>
                  
                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                      If you dispute a charge or file a chargeback without first contacting our support team, your NeamX account may be temporarily suspended. We encourage resolving all concerns with us directly first.
                    </p>
                    
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mt-4">
                      <div className="flex items-start space-x-3">
                        <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-red-800 dark:text-red-200 text-sm">
                            <strong>Important:</strong> Direct communication helps us resolve issues faster and maintain your account in good standing.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Section 5: Policy Changes */}
                <section 
                  id="policy-changes"
                  className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 lg:p-8 shadow-sm "
                >
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-purple-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      5. Policy Changes
                    </h2>
                  </div>
                  
                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    <p className="text-gray-600 dark:text-gray-300">
                      <strong className="text-gray-900 dark:text-white">NeamX</strong> reserves the right to modify this Cancellation and Refund Policy at any time. Updates will be posted on this page, and we advise reviewing it periodically for any changes.
                    </p>
                  </div>
                </section>

                {/* Section 6: Disclaimer */}
                <section 
                  id="disclaimer"
                  className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 lg:p-8 shadow-sm "
                >
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-gray-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      6. Disclaimer
                    </h2>
                  </div>
                  
                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    <p className="text-gray-600 dark:text-gray-300">
                      <strong className="text-gray-900 dark:text-white">NeamX</strong> is not responsible for delays or failures caused by payment processors, banking institutions, or other third-party systems involved in the transaction process.
                    </p>
                  </div>
                </section>
              </div>

              {/* Contact CTA */}
              <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                      Need Help?
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                      Have questions about our refund policy? Our support team is here to help.
                    </p>
                  </div>
                  <a
                    href="mailto:support@neamx.com"
                    className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center space-x-2"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Contact Support</span>
                  </a>
                </div>
              </div>

              {/* Footer Agreement */}
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className=" rounded-lg p-4">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    By using NeamX, you agree to abide by this policy. For further questions or assistance, contact us at{' '}
                    <a 
                      href="mailto:support@neamx.com" 
                      className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 underline"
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

      <Footer/>
    </div>
    </div>
  );
};

export default RefundPolicy;