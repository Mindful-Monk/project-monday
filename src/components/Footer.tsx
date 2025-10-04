'use client'
import Image from 'next/image'
import Link from 'next/link'
import React, { useState } from 'react'
import { Mail, Send, Star, Shield, Award, Users, Zap, TrendingUp, Youtube, Instagram, Twitter } from 'lucide-react'

const Footer = () => {
  const [email, setEmail] = useState('')
  const [isSubscribed, setIsSubscribed] = useState(false)

  const handleNewsletterSubmit = () => {
    if (email) {
      // Handle newsletter signup
      setIsSubscribed(true)
      setEmail('')
      setTimeout(() => setIsSubscribed(false), 3000)
    }
  }

  const trustStats = [
    { icon: Users, label: "Active Creators", value: "50K+" },
    { icon: Zap, label: "Thumbnails Generated", value: "2M+" },
    { icon: TrendingUp, label: "Avg CTR Increase", value: "300%" },
    { icon: Star, label: "User Rating", value: "4.9/5" }
  ]

  return (
    <footer className="relative overflow-hidden py-12">
      {/* Glassmorphism Background */}
      {/* <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-blue-500/5 to-pink-500/10 dark:from-purple-400/20 dark:via-blue-400/10 dark:to-pink-400/20" />
      <div className="absolute inset-0 backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 border-t border-white/20 dark:border-gray-700/30" /> */}
      
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-r from-purple-400/20 to-blue-400/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-gradient-to-r from-pink-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Trust Stats Section */}
        {/* <div className="py-12 border-b border-gray-200/30 dark:border-gray-700/30">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {trustStats.map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl mb-3 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div> */}

        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            {/* Brand Section */}
            <div className="lg:col-span-1 space-y-6">
              <Link href="/" className="inline-block group">
                <div className="flex items-center gap-2 group-hover:scale-105 transition-transform duration-300">
                  <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
                    Neam
                  </h1>
                  <div className="relative">
                    <Image 
                      className="w-10 h-10 drop-shadow-lg" 
                      width={40} 
                      height={40} 
                      src="/logo.webp" 
                      alt="NeamX Logo"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-full blur-md" />
                  </div>
                </div>
              </Link>
              
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed max-w-sm">
                NeamX empowers creators to stand out with AI-generated high-performing thumbnails. 
                <span className="font-semibold text-purple-600 dark:text-purple-400"> Faster than ever.</span>
              </p>

              {/* Newsletter Signup */}
              {/* <div className="space-y-3">
                <h4 className="font-semibold text-gray-900 dark:text-white">Stay Updated</h4>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-sm"
                    />
                  </div>
                  <button
                    onClick={handleNewsletterSubmit}
                    className="px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-lg transition-all duration-300 hover:scale-105 flex items-center gap-1"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                {isSubscribed && (
                  <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Successfully subscribed!
                  </p>
                )}
              </div> */}

              {/* Social Links */}
              {/* <div className="flex gap-4">
                <a 
                  href="https://www.instagram.com/ni3.app/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group p-2 bg-white/30 dark:bg-gray-800/30 backdrop-blur-sm rounded-lg hover:bg-purple-500/20 transition-all duration-300 hover:scale-110"
                  aria-label="Follow us on Instagram"
                >
                  <Image 
                    src="/instagram-logo.png" 
                    className="w-6 h-6 opacity-70 group-hover:opacity-100 transition-opacity" 
                    width={24} 
                    height={24} 
                    alt="Instagram"
                    loading="lazy"
                  />
                </a>
                <a 
                  href="https://www.youtube.com/@ni3space" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group p-2 bg-white/30 dark:bg-gray-800/30 backdrop-blur-sm rounded-lg hover:bg-red-500/20 transition-all duration-300 hover:scale-110"
                  aria-label="Subscribe to our YouTube channel"
                >
                  <Image 
                    src="/youtube.png" 
                    className="w-6 h-6 opacity-70 group-hover:opacity-100 transition-opacity" 
                    width={24} 
                    height={24} 
                    alt="YouTube"
                    loading="lazy"
                  />
                </a>
              </div>
            </div> */}
            <div className="flex  gap-4">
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

            {/* Product Links */}
            <div className="space-y-6">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">Product</h3>
              <nav className="space-y-3">
                {[
                  { href: '/pricing', label: 'Pricing', desc: 'Plans for every creator' },
                  // { href: '/features', label: 'Features', desc: 'AI-powered tools' },
                  // { href: '/templates', label: 'Templates', desc: 'Ready-to-use designs' },
                  // { href: '/api', label: 'API', desc: 'Integrate with your workflow' }
                ].map((link, index) => (
                  <Link 
                    key={index}
                    href={link.href} 
                    className="group block p-3 bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm rounded-lg hover:bg-purple-500/10 transition-all duration-300 hover:scale-105"
                  >
                    <div className="font-medium text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                      {link.label}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{link.desc}</div>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Resources Links */}
            <div className="space-y-6">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">Resources</h3>
              <nav className="space-y-3">
                {[
                  // { href: '/blog', label: 'Blog', desc: 'Tips & tutorials' },
                  { href: 'https://help.neamx.com/', label: 'Help Center', desc: 'Get support' },
                  { href: '/explore', label: 'Community', desc: 'Explore community creations' },
                  // { href: '/case-studies', label: 'Case Studies', desc: 'Success stories' }
                ].map((link, index) => (
                  <Link 
                    key={index}
                    href={link.href} 
                    className="group block p-3 bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm rounded-lg hover:bg-blue-500/10 transition-all duration-300 hover:scale-105"
                  >
                    <div className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {link.label}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{link.desc}</div>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Company & Legal */}
            <div className="space-y-6">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">Company</h3>
              <nav className="space-y-3">
                {[
                  { href: '/about', label: 'About Us', desc: 'Our mission' },
                  { href: '/contact', label: 'Contact', desc: 'Get in touch' },
                  // { href: '/careers', label: 'Careers', desc: 'Join our team' }
                ].map((link, index) => (
                  <Link 
                    key={index}
                    href={link.href} 
                    className="group block p-3 bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm rounded-lg hover:bg-green-500/10 transition-all duration-300 hover:scale-105"
                  >
                    <div className="font-medium text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                      {link.label}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{link.desc}</div>
                  </Link>
                ))}
              </nav>

              {/* Contact Info */}
              <div className="p-4 bg-white/30 dark:bg-gray-800/30 backdrop-blur-sm rounded-lg border border-white/20 dark:border-gray-700/30">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Contact Info</h4>
                <a 
                  href="mailto:support@neamx.com" 
                  className="text-sm text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  support@neamx.com
                </a>
              </div>

              {/* Trust Badges */}
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900 dark:text-white">Trusted & Secure</h4>
                <div className="flex gap-3">
                  <div className="flex items-center gap-1 px-3 py-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <Shield className="w-4 h-4 text-green-600 dark:text-green-400" />
                    <span className="text-xs font-medium text-green-700 dark:text-green-300">SSL Secured</span>
                  </div>
                  <div className="flex items-center gap-1 px-3 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs font-medium text-blue-700 dark:text-blue-300">ISO Certified</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Legal Links */}
        <div className="py-8 border-t border-gray-200/30 dark:border-gray-700/30">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex flex-wrap gap-6 text-sm">
              <Link href="/terms&conditions" className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                Terms & Conditions
              </Link>
              <Link href="/privacy-policy" className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/refund-policy" className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                Refund Policy
              </Link>
              {/* <Link href="/cookie-policy" className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                Cookie Policy
              </Link> */}
            </div>
            
            <div className="text-sm text-gray-500 dark:text-gray-400 text-center">
              <p>© {new Date().getFullYear()} NeamX. Empowering creators worldwide.</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer