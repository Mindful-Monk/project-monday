import React from 'react';
import { Users, Target, Zap, Shield, ArrowRight, Mail, CheckCircle, TrendingUp, Clock, Globe, ArrowUpRight } from 'lucide-react';
import Footer from '@/components/Footer';
import { Metadata } from "next";
import Header from '@/components/Header';
import Link from 'next/link';

export const metadata: Metadata = {
  title: {
    default: "About NeamX - AI-Powered Content Creation Platform",
    template: "%s | NeamX"
  },
  description: "Discover how NeamX is transforming content creation with AI-powered thumbnail generation. Join 400,000+ creators boosting their engagement by 60%.",
  keywords: [
    "AI content creation",
    "thumbnail generator",
    "YouTube thumbnail maker",
    "content creator tools",
    "AI thumbnail generator",
    "video title generator",
    "content optimization",
    "creator economy",
    "social media tools",
    "engagement optimization"
  ],
  authors: [{ name: "NeamX Team" }],
  creator: "NeamX",
  publisher: "NeamX",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://neamx.com'),
  alternates: {
    canonical: '/about',
    languages: {
      'en-US': '/about',
      'es-ES': '/es/about',
      'fr-FR': '/fr/about',
    },
  },
  // openGraph: {
  //   title: "About NeamX - AI-Powered Content Creation Platform",
  //   description: "Discover how NeamX is transforming content creation with AI-powered thumbnail generation. Join 400,000+ creators boosting their engagement by 60%.",
  //   url: "https://neamx.com/about",
  //   siteName: "NeamX",
  //   images: [
  //     {
  //       url: "/og-about.jpg",
  //       width: 1200,
  //       height: 630,
  //       alt: "NeamX About - AI Content Creation Platform",
  //     },
  //   ],
  //   locale: "en_US",
  //   type: "website",
  // },
  // twitter: {
  //   card: "summary_large_image",
  //   title: "About NeamX - AI-Powered Content Creation Platform",
  //   description: "Discover how NeamX is transforming content creation with AI-powered thumbnail generation, title optimization, and script writing.",
  //   creator: "@neamx",
  //   images: ["/twitter-about.jpg"],
  // },
  // robots: {
  //   index: true,
  //   follow: true,
  //   nocache: true,
  //   googleBot: {
  //     index: true,
  //     follow: true,
  //     noimageindex: false,
  //     'max-video-preview': -1,
  //     'max-image-preview': 'large',
  //     'max-snippet': -1,
  //   },
  // },
  // verification: {
  //   google: 'your-google-verification-code',
  //   yandex: 'your-yandex-verification-code',
  // },
  // category: 'technology',
  // other: {
  //   'google-adsense-account': 'ca-pub-xxxxxxxxxx',
  // },
};

// JSON-LD structured data for better SEO
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'NeamX',
  url: 'https://neamx.com',
  logo: 'https://neamx.com/logo.png',
  description: 'AI-powered content creation platform helping creators generate high-converting thumbnails.',
  foundingDate: '2024',
  sameAs: [
    'https://twitter.com/neamxai',
    // 'https://linkedin.com/company/neamx',
    // 'https://github.com/neamx'
  ],
  // contactPoint: {
  //   '@type': 'ContactPoint',
  //   telephone: '+1-XXX-XXX-XXXX',
  //   contactType: 'customer service',
  //   email: 'support@neamx.com'
  // },
  // address: {
  //   '@type': 'PostalAddress',
  //   addressCountry: 'US',
  //   addressLocality: 'Your City',
  //   addressRegion: 'Your State',
  //   postalCode: 'Your ZIP',
  //   streetAddress: 'Your Street Address'
  // },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.8',
    reviewCount: '12000',
    bestRating: '5',
    worstRating: '1'
  }
};

const Page = () => {
  const stats = [
    { number: '400K+', label: 'Active Creators', icon: Users },
    { number: '700K+', label: 'Thumbnails Generated', icon: TrendingUp },
    { number: '60%', label: 'Average CTR Boost', icon: Target },
    { number: '24/7', label: 'Support Available', icon: Clock }
  ];

  const features = [
    {
      icon: Zap,
      title: 'AI-Powered Generation',
      description: 'Create high-converting thumbnails in seconds with our advanced AI trained on millions of successful designs.'
    },
    {
      icon: Target,
      title: 'Optimized for Engagement',
      description: 'Every thumbnail is designed to maximize click-through rates and drive more views to your content.'
    },
    {
      icon: Globe,
      title: 'Multilingual Support',
      description: 'Create content in multiple languages with our comprehensive international support system.'
    },
    {
      icon: Shield,
      title: 'Commercial License',
      description: 'Use generated content commercially with full licensing rights and no attribution required.'
    }
  ];

  const values = [
    {
      title: 'Innovation First',
      description: 'We constantly push the boundaries of what\'s possible with AI-driven creative tools.'
    },
    {
      title: 'Creator-Centric',
      description: 'Every feature is designed with creators in mind, solving real problems they face daily.'
    },
    {
      title: 'Quality Obsessed',
      description: 'We maintain the highest standards for output quality and user experience.'
    }
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />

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

      <Header/>
    <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300">
      {/* Header component would go here */}
       {/* Animated Background Elements */}
       <div className="absolute top-0 left-1/4  hidden md:block w-96 h-96 bg-gradient-to-r from-purple-400/20 to-blue-400/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute hidden md:block bottom-0 right-1/4 w-80 h-80 bg-gradient-to-r from-pink-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000" />

      
      <main className="relative">
        {/* Hero Section */}
        <section className="relative pt-20 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-full text-sm font-medium text-blue-700 dark:text-blue-300 mb-6">
              <Zap className="w-4 h-4 mr-2" />
              Empowering the Next Generation of Creators
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
              Transforming Ideas into 
              <span className="text-blue-600 dark:text-blue-400"> Viral Content</span>
            </h1>
            
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              NeamX combines cutting-edge AI with deep understanding of content psychology to help creators build engaging thumbnails that convert viewers into subscribers.
            </p>
            
            {/* <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="inline-flex items-center px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200">
                Get Started Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
              <button className="inline-flex items-center px-8 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200">
                Watch Demo
              </button>
            </div> */}
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 ">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl mb-4">
                    <stat.icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{stat.number}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Our Mission</h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
                We believe every creator deserves access to professional-grade tools that amplify their unique voice. 
                NeamX eliminates the creative bottlenecks that hold creators back, transforming hours of design work 
                into seconds of AI-powered creativity.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {values.map((value, index) => (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">{value.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{value.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-800/50">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">What Makes NeamX Different</h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Unlike generic design tools, NeamX is specifically trained on high-performing content across platforms, 
                ensuring every output is optimized for maximum engagement.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-300">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mb-6">
                    <feature.icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">{feature.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Story Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">The Story Behind NeamX</h2>
                <div className="space-y-6 text-gray-600 dark:text-gray-300">
                  <p>
                    NeamX was born from a simple observation: the most successful creators weren't just great at content – 
                    they were masters of presentation. Yet the tools to create compelling thumbnails and titles remained 
                    complex, time-consuming, and expensive.
                  </p>
                  <p>
                    Our team of AI researchers, designers, and content creators came together with a shared vision: 
                    democratize access to professional-grade creative tools that actually understand what makes content successful.
                  </p>
                  <p>
                    Today, NeamX serves creators across YouTube, TikTok, Instagram, and beyond – from solo creators 
                    to major brands, all using the same powerful AI that learns from millions of successful content pieces.
                  </p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-8 border border-blue-200 dark:border-blue-800">
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">2024</div>
                  <div className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Founded</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                    Started with a mission to solve the creative bottleneck
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Global Reach</span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">50+ Countries</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Languages</span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">25+ Supported</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Platform Integration</span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">All Major Platforms</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        {/* <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-700">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-6">Ready to Transform Your Content?</h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of creators who've already discovered the power of AI-driven content creation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="inline-flex items-center px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-50 transition-colors duration-200">
                Start Free Trial
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
              <button className="inline-flex items-center px-8 py-3 border border-white/30 text-white font-semibold rounded-lg hover:bg-white/10 transition-colors duration-200">
                View Pricing
              </button>
            </div>
          </div>
        </section> */}

        {/* Contact Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-800/50">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Get in Touch</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-8">
              Have questions about NeamX or want to share your success story? We'd love to hear from you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="mailto:support@neamx.com" 
                className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200"
              >
                <Mail className="w-4 h-4 mr-2" />
                support@neamx.com
              </a>
              {/* <a 
                href="mailto:hello@neamx.com" 
                className="inline-flex items-center px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200"
              >
                General Inquiries
              </a> */}
            </div>
          </div>
        </section>
      </main>

      <Footer/>
    </div>
  </>
  );
};

export default Page;