import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Layers,
  ArrowRight,
  Zap,
  Palette,
  Upload,
  Download,
  Eye,
  Clock,
  Target,
  Cpu,
  Wand2
} from 'lucide-react';

const FeaturesSection = () => {

  interface Feature {
    id: string;
    icon: React.ComponentType;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    metrics: string;
    highlight: string;
    reverse: boolean;
  }

  interface FeatureCardProps {
    feature: Feature;
    index: number;
  }



  const [visibleFeatures, setVisibleFeatures] = useState(new Set());

  const observerRef = useRef<IntersectionObserver | null>(null);


  const features = [
    {
      id: 'instant-thumbnails',
      icon: Sparkles,
      title: 'Instant Viral Thumbnails',
      description: 'No design skills? No problem. Our AI generates eye-catching thumbnails that stand out and get clicks in seconds.',
      image: '/media/feature1.png',
      imageAlt: 'NeamX AI thumbnail generator interface showing instant thumbnail creation',
      metrics: '3x More Clicks',
      highlight: 'Most Popular',
      reverse: false,
      isVideo: true
    },
    {
      id: 'face-integration',
      icon: Layers,
      title: 'Add Your Face, Perfectly',
      description: 'Personalize your thumbnails by adding your own face with a single image. Our AI handles the rest with perfect face integration.',
      image: '/media/feature2.webp',
      imageAlt: 'NeamX face integration feature demo showing personalized thumbnails',
      metrics: '97% Accuracy',
      highlight: 'AI Powered',
      reverse: true
    },
    // {
    //   id: 'smart-text',
    //   icon: Wand2,
    //   title: 'Smart Text & Typography',
    //   description: 'Generate compelling titles and perfectly positioned text that drives engagement. Our AI knows what works.',
    //   image: '/media/feature3.png',
    //   imageAlt: 'NeamX smart text generation feature with typography options',
    //   metrics: '10x Faster',
    //   highlight: 'New',
    //   reverse: false
    // },
    // {
    //   id: 'batch-creation',
    //   icon: Zap,
    //   title: 'Batch Create Hundreds',
    //   description: 'Create multiple thumbnail variations at once. Perfect for A/B testing and finding the highest-performing designs.',
    //   image: '/media/feature4.png',
    //   imageAlt: 'NeamX batch thumbnail creation interface showing multiple variations',
    //   metrics: '50+ Variations',
    //   highlight: 'Pro Feature',
    //   reverse: true
    // },
    // {
    //   id: 'brand-consistency',
    //   icon: Palette,
    //   title: 'Brand-Consistent Designs',
    //   description: 'Maintain your unique brand identity across all thumbnails with custom color schemes, fonts, and style templates.',
    //   image: '/media/feature5.png',
    //   imageAlt: 'NeamX brand consistency tools showing custom templates and styles',
    //   metrics: 'Brand Perfect',
    //   highlight: 'Enterprise',
    //   reverse: false
    // }
  ];

  const FeatureCard = ({ feature, index }: any) => {

    return (
      <div
        id={feature.id}
        data-feature-id={feature.id}
        className={`flex flex-col ${feature.reverse ? 'lg:flex-row-reverse' : 'lg:flex-row'} gap-8 lg:gap-16 items-center mb-24 lg:mb-32 transition-all duration-700 opacity-100 translate-y-0
        }`}
        style={{ transitionDelay: `${index * 150}ms` }}
      >
        {/* Content Side */}
        <div className="flex-1 space-y-6 text-center lg:text-left">
          {/* Icon & Badge */}
          {/* <div className="flex items-center justify-center lg:justify-start gap-4 mb-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 dark:from-purple-400/20 dark:to-blue-400/20 backdrop-blur-sm border border-purple-200/50 dark:border-purple-400/30 flex items-center justify-center">
                <feature.icon className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div> */}

          {/* Title */}
          <h3 className="text-3xl lg:text-4xl xl:text-5xl font-bold text-gray-900 dark:text-white leading-tight">
            {feature.title}
          </h3>

          {/* Description */}
          <p className="text-lg lg:text-xl text-gray-700 dark:text-gray-300 leading-relaxed max-w-2xl">
            {feature.description}
          </p>

          {/* Metrics */}
          {/* <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-500/20 dark:to-emerald-500/20 text-green-700 dark:text-green-300 rounded-full text-sm font-semibold border border-green-200/50 dark:border-green-400/30">
            <Target className="w-4 h-4" />
            {feature.metrics}
          </div> */}

          {/* CTA Button */}
          {/* <div className="pt-4">
            <a href="/dashboard">
              <button className="group bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-4 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                <span className="flex items-center justify-center gap-2">
                  Create Now
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </a>
          </div> */}
        </div>

        {/* Image Side */}
        <div className="flex-1 relative">
          <div className="relative group">
            {/* Glassmorphism Container */}
            <div className="relative overflow-hidden rounded-3xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-lg border border-white/30 dark:border-slate-700/30 p-4 shadow-2xl group-hover:shadow-3xl transition-all duration-500 transform group-hover:scale-[1.02]">
              {/* Background Gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-blue-500/10 dark:from-purple-400/10 dark:to-blue-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Image */}
              <div className="relative z-10 rounded-2xl overflow-hidden">

                {feature.isVideo || false ?
                  <video autoPlay muted loop src="/demoVdo/V2demoshow1.mp4"></video>
                  :
                  <img
                    src={feature.image}
                    alt={feature.imageAlt}
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                }

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              {/* Floating Stats */}
              <div className="absolute top-8 right-8 px-4 py-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-xl border border-white/50 dark:border-slate-700/50 shadow-lg">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">Live Demo</span>
                </div>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -top-4 -left-4 w-24 h-24 bg-gradient-to-br from-purple-400/20 to-blue-400/20 rounded-full blur-xl animate-pulse" />
            <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-xl animate-pulse delay-1000" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      className="w-full py-16 lg:py-24 px-4 bg-gradient-to-br 0"
      aria-label="NeamX AI thumbnail generator features"
    >
      {/* SEO Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": "NeamX AI Thumbnail Generator",
            "description": "AI-powered thumbnail generator for content creators",
            "applicationCategory": "DesignApplication",
            "operatingSystem": "Web",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            },
            "featureList": features.map(f => f.title)
          })
        }}
      />

      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-16 lg:mb-24">
          {/* <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-500/20 dark:to-blue-500/20 text-purple-700 dark:text-purple-300 rounded-full text-sm font-semibold mb-8 border border-purple-200/50 dark:border-purple-400/30">
            <Cpu className="w-4 h-4" />
            AI-Powered Features
          </div> */}

          {/* <h2 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Create like a 
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Pro.
            </span>
          </h2> */}

<h1 
              id="hero-heading"
              className={`text-5xl md:text-7xl xl:text-8xl font-semibold leading-tight tracking-tight text-slate-900 dark:text-slate-50 mb-6`}
              itemProp="name"
            >
              Create like a {' '}
              <span className="relative inline-block">
                <span 
                  className="bg-gradient-to-r my-4 from-purple-600 via-fuchsia-600 to-blue-600 dark:from-purple-400 dark:via-fuchsia-400 dark:to-blue-400 bg-clip-text text-transparent font-bold relative"
                  aria-label="Viral content creation"
                >
                  Pro.
                </span>
              </span>
            </h1>

            <div className="mb-8 transform transition-all duration-700 delay-300 translate-y-0 opacity-100">
            <p 
              className="text-sm md:text-2xl text-gray-600 dark:text-gray-400 mb-8 leading-relaxed"
              itemProp="description"
            >
              {/* Built for creators. Let AI create viral thumbnails, generate{' '} */}
              Go from idea to viral thumbnail in a flash. Experience the future of content creation.
            </p>
          </div>

          {/* <p className="text-xl lg:text-2xl text-gray-700 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Go from idea to viral thumbnail in a flash. Experience the future of content creation.
          </p> */}

          {/* Quick Stats */}
          <div className="flex flex-wrap justify-center gap-8 mt-12">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">100M+</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Views Generated</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">30.2s</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Average Generation Time</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">97.8%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">AI Accuracy Rate</div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="space-y-8">
          {features.map((feature, index) => (
            <FeatureCard key={feature.id} feature={feature} index={index} />
          ))}
        </div>

        {/* Bottom CTA Section */}
        {/* <div className="text-center mt-24 pt-16  md:mx-20 border-gray-200/50 dark:border-slate-700/50">
          <div className="relative overflow-hidden rounded-3xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-lg border border-white/30 dark:border-slate-700/30 p-12 px-4 lg:p-16 shadow-2xl">
           
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-indigo-500/10 dark:from-purple-400/10 dark:via-blue-400/10 dark:to-indigo-400/10" />

            <div className="relative z-10">
              <h3 className="text-xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                Ready to Create Viral Thumbnails?
              </h3>
              <p className="md:text-xl  text-gray-700 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
                Join thousands of creators who've transformed their content with NeamX AI
              </p>
              <div className="text-center mt-12">
                <a href="/dashboard">
                  <button className="group bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-4 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                    <span className="flex items-center justify-center gap-2">
                      <Sparkles className="w-5 h-5 animate-pulse" />
                      Start Creating Thumbnails
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </button>
                </a>
              </div>
            </div>
          </div>
        </div> */}
      </div>
    </section>
  );
};

export default FeaturesSection;