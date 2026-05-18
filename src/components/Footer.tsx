'use client'

import Link from 'next/link'
import Image from 'next/image'

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
)

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
    <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white" />
  </svg>
)

const SocialLink = ({
  href,
  icon,
  label,
}: {
  href: string
  icon: React.ReactNode
  label: string
}) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    aria-label={label}
    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-white hover:text-black transition-all duration-300"
  >
    {icon}
  </a>
)

const Footer = () => {
  return (
    <footer className="w-full text-white border-t border-white/10 relative overflow-hidden">

      {/* Background watermark */}
      <div className="absolute -bottom-20 -right-20 opacity-[0.03] pointer-events-none select-none">
        <h1 className="text-[300px] font-black tracking-tighter text-white leading-none">
          NeamX
        </h1>
      </div>

      <div className="container mx-auto px-6 pt-24 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 mb-24">

          {/* Brand column */}
          <div className="lg:col-span-2 space-y-8">
            <Link
              href="/"
              className="group transition-transform duration-200 hover:scale-105 inline-block"
              aria-label="NeamX home"
            >
              <div className="flex items-center">
                <span className="font-bold text-3xl tracking-tight text-white">Neam</span>
                <Image
                  src="/logo.webp"
                  alt="NeamX Logo"
                  width={40}
                  height={40}
                  className="w-10 h-10 object-contain group-hover:rotate-12 transition-transform duration-300"
                />
              </div>
            </Link>

            <p className="text-gray-400 text-lg leading-relaxed max-w-sm">
              The AI thumbnail generator built specifically for YouTube creators.
            </p>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 w-fit">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-medium text-green-400">All Systems Operational</span>
            </div>
          </div>

          {/* Features */}
          {/* <div className="lg:col-span-1">
            <h4 className="font-semibold text-white mb-6">Features</h4>
            <ul className="space-y-4">
              <li>
                <Link href="/thumbnail" className="text-gray-400 hover:text-white transition-colors">
                  Thumbnail Generator
                </Link>
              </li>
              <li>
                <Link href="/edit" className="text-gray-400 hover:text-white transition-colors">
                  Edit Thumbnail
                </Link>
              </li>
              <li>
                <Link href="/enhance" className="text-gray-400 hover:text-white transition-colors">
                  Enhance Thumbnail
                </Link>
              </li>
              <li>
                <Link href="/thumbnail/gaming" className="text-gray-400 hover:text-white transition-colors">
                  Gaming Thumbnails
                </Link>
              </li>
              <li>
                <Link href="/thumbnail/finance" className="text-gray-400 hover:text-white transition-colors">
                  Finance Thumbnails
                </Link>
              </li>
              <li>
                <Link href="/affiliate" className="text-gray-400 hover:text-white transition-colors">
                  Affiliate Program
                </Link>
              </li>
            </ul>
          </div> */}

          {/* Company */}
          <div className="lg:col-span-1">
            <h4 className="font-semibold text-white mb-6">Company</h4>
            <ul className="space-y-4">
              <li>
                <Link href="/about" className="text-gray-400 hover:text-white transition-colors">
                  About
                </Link>
              </li>
              {/* <li>
                <Link href="/blog" className="text-gray-400 hover:text-white transition-colors">
                  Blog
                </Link>
              </li> */}
              <li>
                <Link href="/explore" className="text-gray-400 hover:text-white transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link href="/changelog" className="text-gray-400 hover:text-white transition-colors">
                  Changelog
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-400 hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-1">
            <h4 className="font-semibold text-white mb-6">Support</h4>
            <ul className="space-y-4">
              <li>
                <Link href="https://help.neamx.com" className="text-gray-400 hover:text-white transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-gray-400 hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="text-gray-400 hover:text-white transition-colors">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="text-gray-400 hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div className="lg:col-span-1">
            <h4 className="font-semibold text-white mb-6">Follow Us</h4>
            <div className="flex gap-4">
              <SocialLink
                href="https://instagram.com/neamx.ai"
                icon={<InstagramIcon className="w-5 h-5" />}
                label="Follow NeamX on Instagram"
              />
              <SocialLink
                href="https://youtube.com/@neamxai"
                icon={<YoutubeIcon className="w-5 h-5" />}
                label="Subscribe to NeamX on YouTube"
              />
              <SocialLink
                href="https://twitter.com/neamxai"
                icon={<XIcon className="w-5 h-5" />}
                label="Follow NeamX on X"
              />
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} NeamX Inc. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="text-gray-500 text-sm hover:text-gray-300 transition-colors">
              Privacy
            </Link>
            <Link href="/terms-and-conditions" className="text-gray-500 text-sm hover:text-gray-300 transition-colors">
              Terms
            </Link>
            <Link href="/refund-policy" className="text-gray-500 text-sm hover:text-gray-300 transition-colors">
              Refunds
            </Link>
          </div>
        </div>

      </div>
    </footer>
  )
}

export default Footer