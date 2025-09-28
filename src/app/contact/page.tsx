import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Metadata } from "next";
import React from "react";
import { 
  Mail, 
  MessageCircle, 
  Clock, 
  Youtube, 
  Instagram, 
  Twitter,
  ArrowRight,
  Shield,
  Headphones,
  ArrowUpRight
} from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact Us - Get Support & Help | NeamX",
  description: "Need help with NeamX? Contact our support team via email or live chat. We respond within 2-6 hours. Get assistance with payments, technical issues, and general inquiries.",
  keywords: "NeamX contact, customer support, help desk, technical support, payment issues, live chat support",
  openGraph: {
    title: "Contact NeamX Support Team",
    description: "Get quick help from our support team. Email us or start a live chat for immediate assistance.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact NeamX Support Team",
    description: "Get quick help from our support team. Email us or start a live chat for immediate assistance.",
  },
};

const ContactPage = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300">
      <Link href='/dashboard/recreate' >
        <div className="relative w-full z-50 hover:opacity-70">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-2 -left-4 w-8 h-8 bg-purple-500/20 rounded-full blur-xl animate-float"></div>
            <div className="absolute top-4 right-8 w-6 h-6 bg-blue-500/20 rounded-full blur-lg animate-float-delayed"></div>
            <div className="absolute -bottom-1 left-1/3 w-4 h-4 bg-indigo-500/20 rounded-full blur-md animate-float"></div>
          </div>
          <div className="relative flex items-center justify-center px-4 py-3 sm:py-4">
            <div className="text-center flex items-center justify-center gap-3 text-white">
              <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-purple-500/25">
                <span className="relative">
                  NEW

                </span>
              </div>
              <div className="flex items-center gap-2 text-sm sm:text-base">
                <span className="font-medium dark:text-gray-200 text-black">
                  Recreate viral images without prompts
                </span>
              </div>
              <div className="relative group">
                <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-300 group-hover:text-white transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <div className="absolute inset-0 bg-white/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            </div>
          </div>
        </div>
      </Link>
        <Header />

        {/* Animated Background Elements */}
       <div className="absolute top-0 left-1/4  hidden md:block w-96 h-96 bg-gradient-to-r from-purple-400/20 to-blue-400/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute hidden md:block bottom-0 right-1/4 w-80 h-80 bg-gradient-to-r from-pink-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000" />

      <div className="px-4 sm:px-6 md:px-8 lg:px-12 xl:px-20 2xl:px-32 flex flex-col items-center pb-20 pt-5">
        
        {/* Hero Section */}
        <section className="text-center max-w-4xl mx-auto space-y-6 mt-12 mb-16">
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight">
              Get in Touch
            </h1>
            <p className="text-gray-600 dark:text-gray-300 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
              We're here to help. Whether it's a question, bug report, or feedback — our team is ready to assist you.
            </p>
          </div>
          
          {/* Response Time Badge */}
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 text-purple-700 dark:text-purple-300 px-4 py-2 rounded-full text-sm font-medium border border-purple-200 dark:border-purple-800">
            <Clock className="w-4 h-4" />
            Typical response time: 2-6 hours
          </div>
        </section>

        {/* Contact Methods Grid */}
        <section className="w-full max-w-6xl mx-auto mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            
            {/* Email Contact */}
            <div className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 sm:p-8 hover:shadow-xl hover:shadow-purple-500/10 dark:hover:shadow-purple-500/20 transition-all duration-300 hover:border-purple-200 dark:hover:border-purple-700">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 space-y-3">
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                    Email Support
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                    Send us a detailed message and we'll get back to you within 2-6 hours.
                  </p>
                  <a 
                    href="mailto:support@neamx.com" 
                    className="inline-flex items-center gap-2 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium transition-colors duration-200 group"
                  >
                    <span className="text-lg">support@neamx.com</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>
              </div>
            </div>

            {/* Live Chat */}
            <div className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 sm:p-8 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:shadow-blue-500/20 transition-all duration-300 hover:border-blue-200 dark:hover:border-blue-700">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 space-y-3">
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                    Live Chat
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                    Get instant help from our support team. Available during business hours.
                  </p>
                  <button 
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                    // onClick={() => {
                    //   // Add your live chat integration here
                    //   console.log('Opening live chat...');
                    // }}
                  >
                    <span>Click on chat icon on bottom right</span>
                    <MessageCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Payment Issues Section */}
        <section className="w-full max-w-4xl mx-auto mb-16">
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/10 dark:to-blue-900/10 border border-purple-200 dark:border-purple-800 rounded-2xl p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 space-y-4">
                <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                  Payment Issues & Billing
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  Having trouble with payments or billing? Help us resolve your issue quickly by including:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                  <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Brief description of the issue</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>Your NeamX account email</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Payment receipt screenshot</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>Transaction date and amount</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Social Media Links */}
        <section className="w-full max-w-2xl mx-auto mb-16">
          <div className="text-center space-y-6">
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Follow Us
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Stay updated with the latest news and updates from NeamX
            </p>
            <div className="flex justify-center gap-4">
              <a 
                href="https://youtube.com/@neamxai" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group w-12 h-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-300 dark:hover:border-red-700 transition-all duration-300 hover:scale-110"
                aria-label="Follow us on YouTube"
              >
                <Youtube className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-red-600 dark:group-hover:text-red-400" />
              </a>
              <a 
                href="https://instagram.com/neamx.ai" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group w-12 h-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center justify-center hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:border-pink-300 dark:hover:border-pink-700 transition-all duration-300 hover:scale-110"
                aria-label="Follow us on Instagram"
              >
                <Instagram className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-pink-600 dark:group-hover:text-pink-400" />
              </a>
              <a 
                href="https://twitter.com/neamxai" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group w-12 h-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center justify-center hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300 hover:scale-110"
                aria-label="Follow us on Twitter"
              >
                <Twitter className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
              </a>
            </div>
          </div>
        </section>

        {/* Privacy Notice */}
        <section className="w-full max-w-4xl mx-auto">
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Privacy & Security
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  Your privacy is important to us. Please avoid sharing sensitive personal information unless it's essential for resolving your issue. We use industry-standard security measures to protect your data.
                </p>
              </div>
            </div>
          </div>
        </section>

      </div>
        <Footer />
    </div>
  );
};

export default ContactPage;