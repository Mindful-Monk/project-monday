"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Mail, MessageCircle, Clock,
  ArrowRight, ShieldCheck,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FeaturebaseSupport from "@/components/FeaturebaseSupport";

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
    <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white" />
  </svg>
)

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
)

const SocialButton = ({
  icon: Icon,
  href,
  label,
}: {
  icon: React.FC<{ className?: string }>
  href: string
  label: string
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="w-12 h-12 flex items-center justify-center bg-white/[0.04] border border-white/[0.08] rounded-xl text-gray-400 hover:text-white hover:bg-[#FF2D87]/10 hover:border-[#FF2D87]/30 transition-all duration-200"
  >
    <Icon className="w-5 h-5" />
  </a>
)

const ContactPage = () => {
  return (
    <div className="min-h-screen bg-[#080808] text-white font-sans selection:bg-[#FF2D87]/20 overflow-hidden">

      <FeaturebaseSupport />
      <Header />

      {/* Background atmosphere */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[#FF2D87]/[0.04] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-[#FF2D87]/[0.02] rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 px-4 sm:px-6 lg:px-8 pb-24 pt-32 max-w-6xl mx-auto">

        {/* Hero */}
        <div className="text-center mb-16">


          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-bold tracking-tighter mb-5 leading-tight"
          >
            How can we{" "}
            <span className="text-[#FF2D87]">help you?</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-lg text-gray-400 max-w-xl mx-auto"
          >
            Bug reports, feature requests, billing questions, or anything else —
            we read every message.
          </motion.p>
        </div>

        {/* Contact grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

          {/* Email support — primary, spans 2 cols */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="group relative overflow-hidden rounded-2xl bg-[#111] border border-white/[0.06] p-8 hover:border-[#FF2D87]/25 hover:bg-[#141414] transition-all duration-300 lg:col-span-2"
          >
            <div className="absolute inset-0 bg-[#FF2D87]/[0.02] opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />

            <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#FF2D87]/10 border border-[#FF2D87]/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <Mail className="w-5 h-5 text-[#FF2D87]" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Email Support
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
                    For bug reports, billing questions, feature requests, or anything that needs a detailed response.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>
                    We respond within{" "}
                    <span className="text-[#FF2D87] font-medium">24 hours</span>
                  </span>
                </div>
              </div>

              <a
                href="mailto:support@neamx.com"
                className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-3 bg-[#FF2D87] text-white rounded-full font-semibold text-sm hover:bg-[#FF4D9E] transition-colors shadow-[0_0_24px_rgba(255,45,135,0.2)] group/btn"
              >
                Send Email
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
              </a>
            </div>
          </motion.div>

          {/* In-app chat */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="group relative overflow-hidden rounded-2xl bg-[#111] border border-white/[0.06] p-8 hover:border-[#FF2D87]/25 hover:bg-[#141414] transition-all duration-300"
          >
            <div className="relative z-10 h-full flex flex-col justify-between gap-8">
              <div>
                <div className="w-12 h-12 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-200">
                  <MessageCircle className="w-5 h-5 text-gray-300" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  In-app Chat
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Quick questions? Use the chat bubble in the bottom right corner of any page.
                </p>
              </div>

              <div className="flex items-center gap-3 px-4 py-3 bg-white/[0.03] border border-white/[0.06] rounded-xl">
                <div className="relative flex-shrink-0">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-60" />
                </div>
                <span className="text-sm text-gray-400">Available now</span>
              </div>
            </div>
          </motion.div>

          {/* Social + community — full width */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="group relative overflow-hidden rounded-2xl bg-[#111] border border-white/[0.06] p-8 hover:border-[#FF2D87]/25 hover:bg-[#141414] transition-all duration-300 lg:col-span-3"
          >
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Follow us
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed max-w-lg">
                  Updates, tutorials, and thumbnail tips. DM us on X for quick questions — we reply.
                </p>
              </div>

              <div className="flex gap-3 flex-shrink-0">
                <SocialButton
                  icon={YoutubeIcon}
                  href="https://youtube.com/@neamxai"
                  label="NeamX on YouTube"
                />
                <SocialButton
                  icon={InstagramIcon}
                  href="https://instagram.com/neamx.ai"
                  label="NeamX on Instagram"
                />
                <SocialButton
                  icon={XIcon}
                  href="https://twitter.com/neamxai"
                  label="NeamX on X"
                />
              </div>
            </div>
          </motion.div>

        </div>

        {/* FAQ nudge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-gray-500">
            Looking for quick answers?{" "}
            <a href="/#faq" className="text-[#FF2D87] hover:underline">
              Check the FAQ
            </a>
            {" "}— most common questions are answered there.
          </p>
        </motion.div>

        {/* Trust note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="mt-6 flex justify-center"
        >
          <div className="inline-flex items-center gap-2.5 px-5 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-full">
            <ShieldCheck className="w-4 h-4 text-green-400" />
            <span className="text-sm text-gray-500">
              Your data is never shared with third parties.
            </span>
          </div>
        </motion.div>

      </div>

      <Footer />
    </div>
  );
};

export default ContactPage;