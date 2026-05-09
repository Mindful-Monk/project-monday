"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Mail,
  MessageCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

// Brand icons — removed from lucide-react v1
const Youtube = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
    <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white" />
  </svg>
)
const Instagram = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
)
const Twitter = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

// Components
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FeaturebaseSupport from "@/components/FeaturebaseSupport";

const ContactPage = () => {
  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-purple-500/30 overflow-hidden">

      <FeaturebaseSupport />

      <Header />

      {/* --- BACKGROUND AMBIENCE --- */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-0 right-0 w-[800px] h-[600px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* Grid Overlay */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none z-0" />

      <div className="relative z-10 px-4 sm:px-6 lg:px-8 pb-24 pt-32 max-w-7xl mx-auto">

        {/* --- HERO SECTION --- */}
        <div className="text-center mb-20">

          {/* Status Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-900/20 border border-green-500/20 text-green-400 text-xs font-bold uppercase tracking-wider mb-8 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            System Online • Support Active
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tighter mb-6"
          >
            How can we <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 via-blue-400 to-purple-400 animate-gradient-x">
              help you today?
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-400 max-w-2xl mx-auto"
          >
            From technical issues to feature requests, our team is ready to assist.
          </motion.p>
        </div>

        {/* --- CONTACT GRID (Bento Style) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* CARD 1: EMAIL SUPPORT (Large) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="group relative overflow-hidden rounded-[32px] bg-zinc-900/50 border border-white/10 p-8 hover:border-purple-500/30 transition-all duration-500 hover:bg-zinc-900/80 lg:col-span-2"
          >
            <div className="absolute inset-0 bg-linear-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between h-full">
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20 group-hover:scale-110 transition-transform duration-300">
                  <Mail className="w-7 h-7 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">Email Support</h3>
                  <p className="text-gray-400 max-w-md">
                    For detailed inquiries, bug reports, or partnership opportunities. We typically respond within a few hours.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>Avg. Response: <span className="text-purple-400 font-medium">2-6 Hours</span></span>
                </div>
              </div>

              <a
                href="mailto:support@neamx.com"
                className="group/btn relative inline-flex items-center gap-3 px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform shadow-[0_0_30px_-5px_rgba(255,255,255,0.3)]"
              >
                <span>Send Email</span>
                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
              </a>
            </div>
          </motion.div>

          {/* CARD 2: LIVE CHAT (Small) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="group relative overflow-hidden rounded-[32px] bg-zinc-900/50 border border-white/10 p-8 hover:border-blue-500/30 transition-all duration-500 hover:bg-zinc-900/80 lg:col-span-1"
          >
            <div className="absolute inset-0 bg-linear-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="relative z-10 h-full flex flex-col justify-between space-y-8">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 mb-6 group-hover:scale-110 transition-transform duration-300">
                  <MessageCircle className="w-7 h-7 text-blue-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Live Chat</h3>
                <p className="text-gray-400">
                  Instant answers for quick questions. Look for the bubble.
                </p>
              </div>

              <div className="p-4 bg-black/40 rounded-xl border border-white/5 flex items-center gap-3">
                <div className="relative">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-75" />
                </div>
                <span className="text-sm font-mono text-gray-300">Agents Online</span>
              </div>
            </div>
          </motion.div>

          {/* CARD 3: SOCIAL & COMMUNITY (Full Width) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="group relative overflow-hidden rounded-[32px] bg-zinc-900/50 border border-white/10 p-8 hover:border-pink-500/30 transition-all duration-500 hover:bg-zinc-900/80 lg:col-span-3"
          >
            <div className="absolute inset-0 bg-linear-to-r from-pink-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="text-left w-full">
                <h3 className="text-2xl font-bold text-white mb-2">Join the Community</h3>
                <p className="text-gray-400 max-w-xl">
                  Follow us for feature updates, tutorials, and design inspiration. Direct message us on Twitter for quick tips on using NeamX.
                </p>
              </div>

              <div className="flex gap-4">
                <SocialButton icon={Youtube} href="https://youtube.com/@neamxai" color="hover:text-red-500 hover:border-red-500/50" />
                <SocialButton icon={Instagram} href="https://instagram.com/neamx.ai" color="hover:text-pink-500 hover:border-pink-500/50" />
                <SocialButton icon={Twitter} href="https://twitter.com/neamxai" color="hover:text-blue-400 hover:border-blue-400/50" />
              </div>
            </div>
          </motion.div>

        </div>

        {/* --- FOOTER NOTE --- */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-20 text-center"
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/5 rounded-full backdrop-blur-md hover:bg-white/10 transition-colors cursor-default">
            <ShieldCheck className="w-4 h-4 text-green-400" />
            <span className="text-sm text-gray-400">
              Your privacy is protected. We never share your data.
            </span>
          </div>
        </motion.div>

      </div>
      <Footer />
    </div>
  );
};

// Helper for Social Buttons
const SocialButton = ({ icon: Icon, href, color }: { icon: any, href: string, color: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={`
        w-14 h-14 flex items-center justify-center 
        bg-black/40 border border-white/10 rounded-2xl 
        text-gray-400 transition-all duration-300 
        hover:scale-110 hover:bg-black ${color}
      `}
  >
    <Icon className="w-6 h-6" />
  </a>
)

export default ContactPage;