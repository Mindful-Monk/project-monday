'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Instagram, Twitter, Youtube, ArrowRight } from 'lucide-react'

const Footer = () => {
  return (
    <footer className="w-full text-white border-t border-white/10 relative overflow-hidden">

      {/* 1. Giant Background Logo (Watermark style) */}
      <div className="absolute -bottom-20 -right-20 opacity-[0.03] pointer-events-none select-none">
        <h1 className="text-[300px] font-black tracking-tighter text-white leading-none">
          NeamX
        </h1>
      </div>

      <div className="container mx-auto px-6 pt-24 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 mb-24">

          {/* BRAND COLUMN (Span 2) */}
          <div className="lg:col-span-2 space-y-8">
            <Link href="/" className="group transition-transform duration-200 hover:scale-105 inline-block" aria-label="NeamX">
              <div className="flex items-center">
                <span className="font-bold text-3xl tracking-tight text-white">
                  Neam
                </span>
                <Image
                  src="/logo.webp"
                  alt="NeamX Logo"
                  width={40}
                  height={40}
                  className="w-10 group-hover:rotate-12 h-10 object-contain object-contain  transition-transform duration-300"
                />
                {/* <span className="text-2xl font-bold tracking-tight">NeamX</span> */}
              </div>
            </Link>

            <p className="text-gray-400 text-lg leading-relaxed max-w-sm">
              The world's most advanced AI thumbnail generator. Built for creators who refuse to be ignored.
            </p>

            {/* Status Indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 w-fit">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-medium text-green-400">All Systems Operational</span>
            </div>
          </div>

          {/* LINKS COLUMN 1 */}
          <div className="lg:col-span-1">
            <h4 className="font-semibold text-white mb-6">Features</h4>
            <ul className="space-y-4">
              <li><Link href="/dashboard/thumbnail-generate" className="text-gray-400 hover:text-white transition-colors">Thumbnail Generator</Link></li>
              <li><Link href="/dashboard/thumbnail-edit" className="text-gray-400 hover:text-white transition-colors">Edit Thumbnail</Link></li>
              <li><Link href="/dashboard/thumbnail-enhance" className="text-gray-400 hover:text-white transition-colors">Enhance Thumbnail</Link></li>
              <li><Link href="/keyword-generator" className="text-gray-400 hover:text-white transition-colors">Keyword Generator</Link></li>
              <li><Link href="/youtube-title-generator" className="text-gray-400 hover:text-white transition-colors">Title Generator</Link></li>
            </ul>
          </div>

          {/* LINKS COLUMN 2 */}
          <div className="lg:col-span-1">
            <h4 className="font-semibold text-white mb-6">Company</h4>
            <ul className="space-y-4">
              <li><Link href="/pricing" className="text-gray-400 hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/explore" className="text-gray-400 hover:text-white transition-colors">Showcase</Link></li>
              <li><Link href="/about" className="text-gray-400 hover:text-white transition-colors">About</Link></li>
              {/* <li><Link href="/blog" className="text-gray-400 hover:text-white transition-colors">Blog</Link></li> */}
              <li><Link href="/contact" className="text-gray-400 hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* LINKS COLUMN 3 */}
          <div className="lg:col-span-1">
            <h4 className="font-semibold text-white mb-6">Support</h4>
            <ul className="space-y-4">
              <li><Link href="https://help.neamx.com" className="text-gray-400 hover:text-white transition-colors">Help Center</Link></li>
              <li><Link href="/refund-policy" className="text-gray-400 hover:text-white transition-colors">Refund Policy</Link></li>
              <li><Link href="/terms&conditions" className="text-gray-400 hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          {/* SOCIAL COLUMN */}
          <div className="lg:col-span-1">
            <h4 className="font-semibold text-white mb-6">Follow Us</h4>
            <div className="flex gap-4">
              <SocialLink href="https://twitter.com/neamxai" icon={<Twitter className="w-5 h-5" />} />
              <SocialLink href="https://instagram.com/neamx.ai" icon={<Instagram className="w-5 h-5" />} />
              <SocialLink href="https://youtube.com/@neamxai" icon={<Youtube className="w-5 h-5" />} />
            </div>
          </div>

        </div>

        {/* BOTTOM BAR */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} NeamX Inc. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="text-sm text-gray-500 hover:text-white transition-colors">Privacy</Link>
            <Link href="/terms&conditions" className="text-sm text-gray-500 hover:text-white transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

// Helper for Social Icons
const SocialLink = ({ href, icon }: { href: string, icon: React.ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-white hover:text-black transition-all duration-300"
  >
    {icon}
  </a>
)

export default Footer