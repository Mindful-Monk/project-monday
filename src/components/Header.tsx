'use client'

import { ArrowRight, ArrowUpRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import Script from "next/script"
import { useState, useEffect, useCallback, useMemo } from "react"

interface NavigationItem {
  href: string
  label: string
  ariaLabel: string
  rel?: string
}

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Optimized scroll handler with debouncing
  const handleScroll = useCallback(() => {
    const scrolled = window.scrollY > 20
    if (scrolled !== isScrolled) {
      setIsScrolled(scrolled)
    }
  }, [isScrolled])

  useEffect(() => {
    let timeoutId: NodeJS.Timeout
    const debouncedHandleScroll = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(handleScroll, 10)
    }

    window.addEventListener('scroll', debouncedHandleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', debouncedHandleScroll)
      clearTimeout(timeoutId)
    }
  }, [handleScroll])

  // Close mobile menu on escape key
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false)
      }
    }

    if (isMobileMenuOpen) {
      document.addEventListener('keydown', handleEscapeKey)
      // Prevent body scroll when menu is open
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey)
      document.body.style.overflow = 'unset'
    }
  }, [isMobileMenuOpen])

  // Memoized navigation items with proper SEO attributes
  const navigationItems: NavigationItem[] = useMemo(() => [
    {
      href: '/pricing',
      label: 'Pricing',
      ariaLabel: 'View our pricing plans and subscription options'
    },
    {
      href: '/dashboard/thumbnail-generate',
      label: 'Thumbnail',
      ariaLabel: 'AI thumbnail maker for YouTube'
    },
    {
      href: '/dashboard/recreate',
      label: 'Recreate',
      ariaLabel: 'Recreate viral images without prompt'
    },
    {
      href: '/dashboard/keyword-generator',
      label: 'Keywords',
      ariaLabel: 'SEO keyword research and generation tool for YouTube'
    },
  ], [])

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(prev => !prev)
  }, [])

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false)
  }, [])

  // Structured data for SEO
  const structuredData = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "NeamX",
    "url": typeof window !== 'undefined' ? window.location.origin : '',
    "logo": typeof window !== 'undefined' ? `${window.location.origin}/logo1.png` : '',
    "description": "AI tools for content creators to create thumbnails, generate keywords, edit images, and much more"
  }), [])

  return (
    <>
      {/* Structured Data for SEO */}
      <Script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <header
        className={`
          fixed left-0 right-0 z-50 transition-all duration-200 ease-in-out
          ${isScrolled
            ? 'backdrop-blur-md bg-white/80 md:top-0 top-3 dark:bg-black/40 shadow-lg shadow-black/5 dark:shadow-white/5 border-b border-gray-200/20 dark:border-gray-700/20'
            : 'backdrop-blur-sm top-15 bg-transparent'
          }
        `}
        role="banner"
        itemScope
        itemType="https://schema.org/WPHeader"
      >
        <nav
          className="max-w-8xl md:mx-10 px-4 sm:px-6 lg:px-8"
          role="navigation"
          aria-label="Main navigation"
          itemScope
          itemType="https://schema.org/SiteNavigationElement"
        >

          {/* announcer banner */}
          {/* <div className="relative w-full">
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
                  <span className="font-medium text-gray-200">
                    Recreate viral images without prompts
                  </span>
                </div>
                <div className="relative group">
                  <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-300 group-hover:text-white transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  <div className="absolute inset-0 bg-white/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              </div>
            </div>
          </div> */}




          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo Section - Enhanced for SEO */}
            <Link
              href="/"
              className="flex items-center gap-1 group transition-transform duration-200 hover:scale-105  rounded-lg"
              aria-label="NeamX - AI-powered content creation platform homepage"
              itemProp="url"
            >
              <h1
                className="text-xl md:text-3xl font-extrabold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent"
                itemProp="name"
                aria-label="NeamX"
              >
                Neam
              </h1>
              <div className="relative">
                <Image
                  className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 transition-transform duration-200 group-hover:rotate-12"
                  width={40}
                  height={40}
                  src="/logo1.png"
                  alt="NeamX - AI content creation platform logo"
                  priority
                  loading="eager"
                  quality={90}
                  sizes="(max-width: 640px) 24px, (max-width: 1024px) 32px, 40px"
                />
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200" aria-hidden="true"></div>
              </div>
            </Link>

            {/* Navigation and CTA */}
            <div className="flex items-center gap-6 lg:gap-10">
              {/* Desktop Navigation */}
              <nav
                className="hidden lg:flex items-center space-x-1"
                aria-label="Primary navigation"
              >
                {navigationItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="relative px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-200 rounded-lg hover:bg-white/50 dark:hover:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 group"
                    aria-label={item.ariaLabel}
                    rel={item.rel}
                    itemProp="url"
                  >
                    <span itemProp="name">{item.label}</span>
                  </Link>
                ))}
              </nav>

              {/* Enhanced CTA Button */}
              <Link
                href="/dashboard"
                className="group bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-3 px-5 rounded-full md:text-base text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-transparent"
                aria-label="Start creating content with NeamX dashboard"
                rel="nofollow"
              >
                <span className="flex items-center justify-center gap-2">
                  Create Now
                  <ArrowRight
                    className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                    aria-hidden="true"
                  />
                </span>
              </Link>

              {/* Enhanced Mobile Menu Button */}
              <button
                type="button"
                className="lg:hidden relative w-10 h-10 rounded-lg bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-200/30 dark:border-gray-700/30 flex items-center justify-center hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                onClick={toggleMobileMenu}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
                aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              >
                <div className="w-5 h-5 flex flex-col justify-center items-center" aria-hidden="true">
                  <span className={`w-4 h-0.5 bg-gray-700 dark:bg-gray-200 transition-all duration-200 ${isMobileMenuOpen ? 'rotate-45 translate-y-0.5' : ''}`}></span>
                  <span className={`w-4 h-0.5 bg-gray-700 dark:bg-gray-200 transition-all duration-200 mt-1 ${isMobileMenuOpen ? 'opacity-0' : ''}`}></span>
                  <span className={`w-4 h-0.5 bg-gray-700 dark:bg-gray-200 transition-all duration-200 mt-1 ${isMobileMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></span>
                </div>
              </button>
            </div>
          </div>

          {/* Enhanced Mobile Menu */}
          <div
            id="mobile-menu"
            className={`lg:hidden transition-all duration-300 ease-in-out ${isMobileMenuOpen ? 'max-h-80 opacity-100 visible' : 'max-h-0 opacity-0 invisible'
              } overflow-hidden`}
            aria-hidden={!isMobileMenuOpen}
          >
            <nav
              className="py-4 space-y-2 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-2xl mt-2 border border-gray-200/30 dark:border-gray-700/30 shadow-lg"
              aria-label="Mobile navigation"
            >
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block px-6 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/60 dark:hover:bg-gray-800/60 transition-all duration-200 rounded-lg mx-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  onClick={closeMobileMenu}
                  aria-label={item.ariaLabel}
                  rel={item.rel}
                  tabIndex={isMobileMenuOpen ? 0 : -1}
                >
                  {item.label}
                </Link>
              ))}

            </nav>
          </div>
        </nav>

        {/* Mobile Menu Backdrop */}
        {isMobileMenuOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/20 backdrop-blur-sm -z-10"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
        )}
      </header>
    </>
  )
}

export default Header