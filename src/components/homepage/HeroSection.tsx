'use client'

import React, { useMemo, useCallback } from 'react'
import { ArrowRight, Star } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Roboto } from 'next/font/google'
import Script from 'next/script'

// Optimized font loading with display swap
const roboto = Roboto({
  weight: '600',
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-roboto',
})

interface AvatarData {
  src: string
  alt: string
  gradient: string
  name: string
}

interface HeroSectionProps {
  className?: string
  userCount?: string
  rating?: number
}

const NeamXHeroSection: React.FC<HeroSectionProps> = ({ 
  className = '',
  userCount = '450000',
  rating = 5
}) => {
  // Memoized avatar data with proper alt text for accessibility
  const avatars: AvatarData[] = useMemo(() => [
    { 
      src: '/media/testimonialAvatar2.webp', 
      alt: 'Sarah Johnson - Content Creator using NeamX',
      gradient: 'from-purple-500 to-blue-500',
      name: 'Sarah Johnson'
    },
    { 
      src: '/media/testimonialAvatar4.webp', 
      alt: 'Mike Chen - YouTuber using NeamX AI tools',
      gradient: 'from-cyan-500 to-purple-500',
      name: 'Mike Chen'
    },
    { 
      src: '/media/testimonialAvatar3.webp', 
      alt: 'Emma Rodriguez - Digital Creator with NeamX',
      gradient: 'from-blue-500 to-cyan-500',
      name: 'Emma Rodriguez'
    },
  ], [])

  // Memoized structured data for SEO - FIXED VERSION
  const structuredData = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'NeamX AI Thumbnail Generator',
    description: 'AI-powered thumbnail generator and content creation platform for viral thumbnails, keyword generation, image editing, and content optimization. Create scroll-stopping thumbnails in seconds.',
    applicationCategory: 'DesignApplication',
    operatingSystem: 'Web',
    url: 'https://neamx.com',
    image: 'https://neamx.com/og-image.jpg',
    offers: {
      '@type': 'Offer',
      price: '7.00',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url: 'https://neamx.com/pricing'
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: rating.toString(),
      reviewCount: parseInt(userCount),
      ratingCount: parseInt(userCount),
      bestRating: '5',
      worstRating: '1',
    },
    author: {
      '@type': 'Organization',
      name: 'NeamX',
      url: 'https://neamx.com'
    },
  }), [rating, userCount])

  // Organization structured data
  const organizationData = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'NeamX',
    url: 'https://neamx.com',
    logo: 'https://neamx.com/logo.png',
    description: 'Leading AI-powered thumbnail generator and content creation platform',
    sameAs: [
      'https://twitter.com/neamx',
      'https://facebook.com/neamx',
      'https://instagram.com/neamx'
    ]
  }), [])

  const handleCTAClick = useCallback((event: React.MouseEvent<HTMLAnchorElement>) => {
    // Analytics tracking could be added here
    // gtag('event', 'click', { event_category: 'CTA', event_label: 'Hero Section' })
  }, [])

  const displayUserCount = useMemo(() => {
    const num = parseInt(userCount)
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M+`
    if (num >= 1000) return `${(num / 1000).toFixed(0)}K+`
    return userCount
  }, [userCount])

  return (
    <>
      {/* Structured Data for SEO - Software Application */}
      <Script
        id="software-application-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        strategy="beforeInteractive"
      />

      {/* Structured Data for Organization */}
      <Script
        id="organization-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData) }}
        strategy="beforeInteractive"
      />

      {/* WebSite structured data for search box */}
      <Script
        id="website-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'NeamX',
            url: 'https://neamx.com',
            description: 'Create viral thumbnails in seconds with AI',
            potentialAction: {
              '@type': 'SearchAction',
              target: 'https://neamx.com/search?q={search_term_string}',
              'query-input': 'required name=search_term_string'
            }
          })
        }}
        strategy="beforeInteractive"
      />

      <section 
        className={`relative max-w-screen flex items-center justify-center px-4 md:pt-20 py-5 ${className}`}
        aria-labelledby="hero-heading"
        role="banner"
      >
        {/* SEO-optimized background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute top-1/4 left-1/4 hidden md:block w-96 h-96 bg-gradient-to-r from-purple-400/10 to-blue-400/10 rounded-full blur-3xl animate-pulse opacity-50" />
          <div className="absolute bottom-1/4 right-1/4 hidden md:block w-80 h-80 bg-gradient-to-r from-pink-400/10 to-purple-400/10 rounded-full blur-3xl animate-pulse opacity-50" />
        </div>

        <div className="relative z-10 text-center max-w-6xl mx-auto">
          {/* Enhanced Social Proof Section with proper schema markup */}
          <div 
            className="flex items-center justify-center mb-8 transform transition-all duration-700 translate-y-0 opacity-100"
          >
            <div 
              className="flex items-center space-x-4 px-6 py-3 rounded-full bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-lg"
              role="group"
              aria-label={`Customer testimonials and ratings - ${rating} stars from ${displayUserCount} creators`}
            >
              {/* User Avatars */}
              <div 
                className="flex -space-x-2" 
                role="img" 
                aria-label={`Trusted by ${displayUserCount} content creators`}
              >
                {avatars.map((avatar, index) => (
                  <div
                    key={`avatar-${index}`}
                    className={`relative w-10 h-10 rounded-full bg-gradient-to-r ${avatar.gradient} border-2 border-white dark:border-gray-700 shadow-sm overflow-hidden`}
                  >
                    <Image
                      className="w-full h-full object-cover"
                      src={avatar.src}
                      width={40}
                      height={40}
                      alt={avatar.alt}
                      loading="eager"
                      priority={index < 2}
                      sizes="40px"
                    />
                  </div>
                ))}
              </div>

              {/* Rating and Stats */}
              <div className="flex flex-col items-start">
                <div 
                  className="flex items-center space-x-1" 
                  role="img" 
                  aria-label={`${rating} out of 5 stars rating`}
                >
                  {Array.from({ length: rating }, (_, i) => (
                    <Star 
                      key={`star-${i}`} 
                      className="w-4 h-4 text-yellow-400 fill-current" 
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="md:text-sm text-xs text-gray-600 dark:text-gray-300 font-medium">
                  <span className="hidden md:inline">Trusted by </span>
                  <span>{displayUserCount}</span> creators
                </p>
              </div>
            </div>
          </div>

          {/* Enhanced Main Headline */}
          <header className="mb-6 transform transition-all duration-700 delay-200 translate-y-0 opacity-100">
            <h1 
              id="hero-heading"
              className={`${roboto.className} text-5xl md:text-7xl xl:text-9xl font-semibold leading-tight tracking-tight text-slate-900 dark:text-slate-50 mb-6`}
            >
              Viral Thumbnails <br />
              <span className="relative inline-block">
                <span 
                  className="bg-gradient-to-r my-4 from-purple-600 via-fuchsia-600 to-blue-600 dark:from-purple-400 dark:via-fuchsia-400 dark:to-blue-400 bg-clip-text text-transparent font-bold relative"
                  aria-label="Create viral content in seconds"
                >
                  in Seconds
                </span>
              </span>
            </h1>
          </header>

          {/* Enhanced Subtitle */}
          <div className="mb-8 transform transition-all duration-700 delay-300 translate-y-0 opacity-100">
            <p className="text-sm md:text-2xl text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
              The world's most popular AI thumbnail maker.
              <br className="hidden md:block" />
              Built for creators, by creators.
            </p>
          </div>

          {/* Enhanced CTA Section */}
          <div className="mb-12 w-fit mx-auto">
            <Link
              href="/dashboard"
              onClick={handleCTAClick}
              className="inline-block group bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold md:py-4 md:px-8 py-3 px-4 rounded-full md:text-xl text-base transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800 focus:ring-offset-2"
              aria-label="Start creating viral thumbnails with NeamX AI thumbnail generator"
            >
              <span className="flex items-center justify-center gap-2">
                <span>Create Now</span>
                <ArrowRight 
                  className="w-5 h-5 group-hover:translate-x-1 transition-transform" 
                  aria-hidden="true"
                />
              </span>
            </Link>

            <div 
              className="flex mt-3 flex-wrap items-center justify-center gap-6 md:text-sm text-xs text-gray-500 dark:text-gray-400"
              aria-label="Platform features and benefits"
            >
              {/* Additional content can go here */}
            </div>
          </div>
        </div>

        {/* Skip to main content link for accessibility */}
        <a 
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-600 text-white px-4 py-2 rounded-md z-50"
        >
          Skip to main content
        </a>
      </section>
    </>
  )
}

// Default export with display name for debugging
NeamXHeroSection.displayName = 'NeamXHeroSection'

export default NeamXHeroSection