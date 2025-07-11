'use client'
import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Shield, 
  AlertCircle, 
  CheckCircle, 
  Mail, 
  FileText,
  Calendar,
  Link,
  Scale,
  Globe,
  UserCheck,
  Ban,
  ExternalLink
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const TermsAndConditions = () => {
  const [activeSection, setActiveSection] = useState('');

  const sections = [
    { id: 'acceptance', title: 'Acceptance of Terms', icon: UserCheck },
    { id: 'use-of-services', title: 'Use of Services', icon: CheckCircle },
    { id: 'intellectual-property', title: 'Intellectual Property', icon: Shield },
    { id: 'third-party-links', title: 'Third-Party Links', icon: ExternalLink },
    { id: 'limitations', title: 'Limitations of Liability', icon: AlertCircle },
    { id: 'prohibited-uses', title: 'Prohibited Uses', icon: Ban },
    { id: 'dispute-resolution', title: 'Dispute Resolution', icon: Scale },
    { id: 'contact', title: 'Contact Information', icon: Mail }
  ];

  const scrollToSection = (sectionId: string) => {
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
        <div className="absolute top-0 left-1/4 hidden md:block w-96 h-96 bg-gradient-to-r from-purple-400/20 to-blue-400/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute hidden md:block bottom-0 right-1/4 w-80 h-80 bg-gradient-to-r from-pink-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000" />

        <main className="px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="max-w-6xl mx-auto">

            <div className="grid lg:grid-cols-4 gap-8">
              
              {/* Table of Contents - Desktop Sidebar */}
              <div className="lg:col-span-1">
                <div className="sticky top-8">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 lg:p-8 dark:border-blue-800 rounded-2xl p-6 shadow-sm border border-gray-200">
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
                <div className="from-blue-50 to-indigo-50 rounded-2xl p-6 lg:p-8 shadow-sm mb-8">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                        Terms and Conditions
                      </h1>
                      <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4" />
                          <span>Last updated: June 1, 2025</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-blue-800 dark:text-blue-200 text-sm">
                          <strong>Important:</strong> By accessing and using NeamX services, you agree to be bound by these Terms and Conditions. Please read them carefully.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Policy Content */}
                <div className="space-y-8">
                  
                  {/* Section 1: Acceptance of Terms */}
                  <section 
                    id="acceptance"
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                  >
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                        <UserCheck className="w-5 h-5 text-green-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        1. Acceptance of Terms
                      </h2>
                    </div>
                    
                    <div className="prose prose-gray dark:prose-invert max-w-none">
                      <p className="text-gray-600 dark:text-gray-300 mb-4">
                        Welcome to the Terms of Service (these "Terms") for the website{" "}
                        <a href="https://neamx.com" className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 underline">
                          https://neamx.com
                        </a>{" "}
                        (the "Website") operated by <strong className="text-gray-900 dark:text-white">NeamX</strong> ("Company", "we", "us"). The Website,
                        including all content, features, and services available through it,
                        are collectively referred to as the "Services".
                      </p>
                      <p className="text-gray-600 dark:text-gray-300">
                        The terms "you", "your", "user", and "visitor" refer to anyone accessing or using our Services. By using NeamX, you acknowledge that you have read, understood, and agree to be bound by these Terms.
                      </p>
                    </div>
                  </section>

                  {/* Section 2: Use of Services */}
                  <section 
                    id="use-of-services"
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                  >
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-blue-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        2. Use of Services
                      </h2>
                    </div>
                    
                    <div className="prose prose-gray dark:prose-invert max-w-none">
                      <p className="text-gray-600 dark:text-gray-300 mb-4">
                        Your use of <strong className="text-gray-900 dark:text-white">NeamX</strong> is governed by the following conditions:
                      </p>
                      
                      <div className="rounded-lg p-4 mt-4">
                        <ul className="space-y-3 text-gray-600 dark:text-gray-300">
                          <li className="flex items-start space-x-3">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            <span>The content on this website is subject to change without prior notice</span>
                          </li>
                          <li className="flex items-start space-x-3">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            <span>We do not guarantee the accuracy or completeness of the materials offered on NeamX</span>
                          </li>
                          <li className="flex items-start space-x-3">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            <span>Use of any information or tools from NeamX is entirely at your own risk</span>
                          </li>
                          <li className="flex items-start space-x-3">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            <span>It is your responsibility to ensure that any Services or outputs meet your specific needs</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </section>

                  {/* Section 3: Intellectual Property */}
                  <section 
                    id="intellectual-property"
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                  >
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                        <Shield className="w-5 h-5 text-purple-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        3. Intellectual Property
                      </h2>
                    </div>
                    
                    <div className="prose prose-gray dark:prose-invert max-w-none">
                      <p className="text-gray-600 dark:text-gray-300 mb-4">
                        All content, design, and visuals on the platform are owned by or licensed to <strong className="text-gray-900 dark:text-white">NeamX</strong>. This includes but is not limited to:
                      </p>
                      
                      <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4 mt-4">
                        <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                          <li className="flex items-start space-x-2">
                            <Shield className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                            <span>Text content, graphics, logos, and images</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <Shield className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                            <span>Software, code, and technical implementations</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <Shield className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                            <span>User interface designs and layouts</span>
                          </li>
                        </ul>
                      </div>
                      
                      <p className="text-gray-600 dark:text-gray-300 mt-4">
                        Unauthorized reproduction is prohibited and may result in legal action. All trademarks reproduced on this website, which are not the property of or licensed to NeamX, are acknowledged accordingly.
                      </p>
                    </div>
                  </section>

                  {/* Section 4: Third-Party Links */}
                  <section 
                    id="third-party-links"
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                  >
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                        <ExternalLink className="w-5 h-5 text-orange-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        4. Third-Party Links
                      </h2>
                    </div>
                    
                    <div className="prose prose-gray dark:prose-invert max-w-none">
                      <p className="text-gray-600 dark:text-gray-300 mb-4">
                        Our website may include links to third-party sites. These are provided for convenience and do not imply endorsement.
                      </p>
                      
                      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mt-4">
                        <div className="flex items-start space-x-3">
                          <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-amber-800 dark:text-amber-200 text-sm">
                              <strong>Disclaimer:</strong> We are not responsible for content on external websites. Please review their terms and privacy policies before use.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Section 5: Limitations of Liability */}
                  <section 
                    id="limitations"
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                  >
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        5. Limitations of Liability
                      </h2>
                    </div>
                    
                    <div className="prose prose-gray dark:prose-invert max-w-none">
                      <p className="text-gray-600 dark:text-gray-300 mb-4">
                        <strong className="text-gray-900 dark:text-white">NeamX</strong> expressly excludes liability for any inaccuracies or errors to the fullest extent permitted by law. Additionally:
                      </p>
                      
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mt-4">
                        <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                          <li className="flex items-start space-x-2">
                            <Ban className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                            <span>We are not liable for failed transactions due to cardholder banking limits</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <Ban className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                            <span>We are not responsible for authorization issues with the acquiring bank</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <Ban className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                            <span>We disclaim liability for any indirect or consequential damages</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </section>

                  {/* Section 6: Prohibited Uses */}
                  <section 
                    id="prohibited-uses"
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                  >
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                        <Ban className="w-5 h-5 text-red-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        6. Prohibited Uses
                      </h2>
                    </div>
                    
                    <div className="prose prose-gray dark:prose-invert max-w-none">
                      <p className="text-gray-600 dark:text-gray-300 mb-4">
                        Any misuse of our platform may result in legal claims and/or criminal prosecution. You are prohibited from:
                      </p>
                      
                      <div className="space-y-4">
                        <div className="flex items-start space-x-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                          <Ban className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-gray-600 dark:text-gray-300 text-sm">
                              Using the service for any unlawful purpose or to solicit others to perform unlawful acts
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-start space-x-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                          <Ban className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-gray-600 dark:text-gray-300 text-sm">
                              Attempting to gain unauthorized access to any portion of the service
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-start space-x-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                          <Ban className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-gray-600 dark:text-gray-300 text-sm">
                              Interfering with or disrupting the service or servers connected to the service
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Section 7: Dispute Resolution */}
                  <section 
                    id="dispute-resolution"
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                  >
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/20 rounded-lg flex items-center justify-center">
                        <Scale className="w-5 h-5 text-indigo-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        7. Dispute Resolution
                      </h2>
                    </div>
                    
                    <div className="prose prose-gray dark:prose-invert max-w-none">
                      <p className="text-gray-600 dark:text-gray-300 mb-4">
                        All disputes arising out of or in connection with your use of <strong className="text-gray-900 dark:text-white">NeamX</strong> are subject to the jurisdiction of the courts of India.
                      </p>
                      
                      <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg p-4 mt-4">
                        <div className="flex items-start space-x-3">
                          <Globe className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-indigo-800 dark:text-indigo-200 text-sm">
                              <strong>Governing Law:</strong> These Terms shall be governed by and construed in accordance with the laws of India.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Section 8: Contact Information */}
                  <section 
                    id="contact"
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 lg:p-8 border border-blue-200 dark:border-blue-800 shadow-sm"
                  >
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                        <Mail className="w-5 h-5 text-blue-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        8. Contact Information
                      </h2>
                    </div>
                    
                    <div className="prose prose-gray dark:prose-invert max-w-none">
                      <p className="text-gray-600 dark:text-gray-300">
                        If you have any questions about these Terms and Conditions, please contact us at:
                      </p>
                      
                      <div className="mt-4 space-y-2">
                        <div className="flex items-center space-x-3">
                          <Mail className="w-5 h-5 text-blue-500 flex-shrink-0" />
                          <a 
                            href="mailto:support@neamx.com" 
                            className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 underline"
                          >
                            support@neamx.com
                          </a>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Globe className="w-5 h-5 text-blue-500 flex-shrink-0" />
                          <a 
                            href="https://neamx.com" 
                            className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 underline"
                          >
                            https://neamx.com
                          </a>
                        </div>
                      </div>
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
                        Have questions about our terms? Our support team is here to help.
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
                  <div className="rounded-lg p-4">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      By using this website, you agree to these Terms and Conditions. For any questions or concerns, please contact us at{' '}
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

export default TermsAndConditions;