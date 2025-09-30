import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Star, Play, Users, TrendingUp, Sparkles, ArrowRight } from 'lucide-react';

const TestimonialCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const testimonials = [
    {
      content: "NeamX literally saved me hours every week. I now create scroll-stopping thumbnails in minutes that get 300% more clicks!",
      name: "Jordan Kim",
      role: "Tech Reviewer",
      company: "TechFlow",
      image: "/testimonials/testimonial5.jpg",
      rating: 5,
      metric: "300% more clicks",
      videoViews: "2.3M",
      publishedDate: "2024-09-15"
    },
    {
      content: "My client content looks 10x more polished now. This AI thumbnail maker is a game-changer for social media managers.",
      name: "Lena Ortiz",
      role: "Instagram Reels Coach",
      company: "SocialGrowth",
      image: "/testimonials/testimonial4.jpg",
      rating: 5,
      metric: "10x more polished",
      videoViews: "1.8M",
      publishedDate: "2024-08-22"
    },
    {
      content: "Thumbnails that pop, titles that hook, and I didn't have to touch Photoshop. NeamX AI is all I need for viral content.",
      name: "Chris Dawson",
      role: "Gaming Streamer",
      company: "GameStream Pro",
      image: "/testimonials/testimonial6.jpg",
      rating: 5,
      metric: "Zero Photoshop needed",
      videoViews: "5.2M",
      publishedDate: "2024-09-01"
    },
    {
      content: "I launched my YouTube channel using NeamX AI thumbnail generator. First 5 videos hit over 10K views — the results speak for themselves.",
      name: "Riya Mehta",
      role: "Personal Finance Creator",
      company: "MoneyWise",
      image: "/testimonials/testimonial2.jpg",
      rating: 5,
      metric: "10K+ views per video",
      videoViews: "892K",
      publishedDate: "2024-07-18"
    },
    {
      content: "I've tried all the AI thumbnail tools. NeamX stands out with speed, accuracy, and creativity that drives real engagement.",
      name: "Daniel Okoye",
      role: "AI & Productivity Influencer",
      company: "ProductivityHub",
      image: "/testimonials/testimonial1.jpg",
      rating: 5,
      metric: "Best AI accuracy",
      videoViews: "3.1M",
      publishedDate: "2024-08-05"
    },
    {
      content: "AI thumbnail creation is the future. NeamX gave my music content the professional edge it needed to go viral.",
      name: "Ethan Brooks",
      role: "Indie Musician",
      company: "MusicViral",
      image: "/testimonials/testimonial3.jpg",
      rating: 5,
      metric: "Professional edge",
      videoViews: "1.5M",
      publishedDate: "2024-09-10"
    }
  ];

  const itemsPerSlide = 3;
  const totalSlides = Math.ceil(testimonials.length / itemsPerSlide);

  useEffect(() => {
    if (isAutoPlaying) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % totalSlides);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isAutoPlaying, totalSlides]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
    setIsAutoPlaying(false);
  };

  const goToSlide = (index:any) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };

  const renderStars = (rating:any) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
        aria-hidden="true"
      />
    ));
  };

  // Calculate average rating for aggregate rating
  const averageRating = testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length;

  return (
    <section
      className="w-full py-16 px-4 transition-all duration-500"
      aria-label="Customer testimonials and reviews for NeamX AI thumbnail generator"
    >
      {/* SEO Structured Data - Product with AggregateRating */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": "NeamX AI Thumbnail Generator",
            "applicationCategory": "DesignApplication",
            "operatingSystem": "Web",
            "description": "AI-powered thumbnail generator for content creators. Create scroll-stopping thumbnails in minutes that drive 300% more clicks.",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            },
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": averageRating.toFixed(1),
              "reviewCount": testimonials.length,
              "bestRating": "5",
              "worstRating": "1"
            }
          })
        }}
      />

      {/* SEO Structured Data - Individual Reviews */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "NeamX AI Thumbnail Generator Reviews",
            "description": "Customer testimonials and reviews for NeamX AI thumbnail maker from content creators",
            "itemListElement": testimonials.map((testimonial, index) => ({
              "@type": "Review",
              "position": index + 1,
              "itemReviewed": {
                "@type": "SoftwareApplication",
                "name": "NeamX AI Thumbnail Generator",
                "applicationCategory": "DesignApplication",
                "operatingSystem": "Web"
              },
              "reviewRating": {
                "@type": "Rating",
                "ratingValue": testimonial.rating,
                "bestRating": 5,
                "worstRating": 1
              },
              "author": {
                "@type": "Person",
                "name": testimonial.name,
                "jobTitle": testimonial.role
              },
              "reviewBody": testimonial.content,
              "datePublished": testimonial.publishedDate,
              "publisher": {
                "@type": "Organization",
                "name": "NeamX"
              }
            }))
          })
        }}
      />

      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <header className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
            Loved by <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Content Creators
            </span>
          </h2>

          <p className="text-xl md:text-2xl mb-6 text-gray-700 dark:text-gray-300">
            Join 450,000+ creators using NeamX AI thumbnail generator to boost engagement
          </p>

          {/* Trust Indicators with Schema.org markup */}
          <div className="flex flex-wrap justify-center items-center gap-8 mb-8" role="list">
            <div className="flex items-center gap-2" role="listitem">
              <Users className="w-5 h-5 text-purple-600" aria-hidden="true" />
              <span className="font-semibold text-gray-900 dark:text-white">
                50K+ Reviews
              </span>
            </div>
            <div className="flex items-center gap-2" role="listitem">
              <TrendingUp className="w-5 h-5 text-blue-600" aria-hidden="true" />
              <span className="font-semibold text-gray-900 dark:text-white">
                300% More Clicks
              </span>
            </div>
            <div className="flex items-center gap-2" role="listitem">
              <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" aria-hidden="true" />
              <span className="font-semibold text-gray-900 dark:text-white">
                4.9/5 Rating
              </span>
            </div>
          </div>
        </header>

        {/* Carousel Container */}
        <div className="relative" role="region" aria-roledescription="carousel" aria-label="Testimonials carousel">
          {/* Main Carousel */}
          <div className="overflow-hidden rounded-2xl">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
              role="group"
              aria-live="polite"
              aria-atomic="true"
            >
              {Array.from({ length: totalSlides }, (_, slideIndex) => (
                <div 
                  key={slideIndex} 
                  className="w-full flex-shrink-0"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`Slide ${slideIndex + 1} of ${totalSlides}`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-2">
                    {testimonials
                      .slice(slideIndex * itemsPerSlide, (slideIndex + 1) * itemsPerSlide)
                      .map((testimonial, index) => (
                        <article
                          key={`${slideIndex}-${index}`}
                          className="group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-2xl bg-white/40 backdrop-blur-lg border border-white/20 hover:bg-white/60 dark:bg-slate-800/80 dark:backdrop-blur-lg dark:border-slate-700/50 dark:hover:bg-slate-700/80"
                          itemScope
                          itemType="https://schema.org/Review"
                        >
                          {/* Hidden meta for SEO */}
                          <meta itemProp="datePublished" content={testimonial.publishedDate} />
                          <meta itemProp="inLanguage" content="en" />
                          
                          {/* Glassmorphism Overlay */}
                          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 dark:from-purple-400/10 dark:to-blue-400/10" aria-hidden="true" />

                          {/* Content */}
                          <div className="relative z-10">
                            {/* Rating */}
                            <div className="flex items-center gap-1 mb-4" itemProp="reviewRating" itemScope itemType="https://schema.org/Rating">
                              <meta itemProp="ratingValue" content={testimonial.rating.toString()} />
                              <meta itemProp="bestRating" content="5" />
                              <meta itemProp="worstRating" content="1" />
                              {renderStars(testimonial.rating)}
                              <span className="sr-only">{testimonial.rating} out of 5 stars</span>
                            </div>

                            {/* Testimonial Content */}
                            <blockquote className="text-lg md:text-xl mb-6 leading-relaxed text-gray-800 dark:text-gray-100" itemProp="reviewBody">
                              "{testimonial.content}"
                            </blockquote>

                            {/* Metric Highlight */}
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold mb-4 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 border border-purple-200 dark:from-purple-500/20 dark:to-blue-500/20 dark:text-purple-300 dark:border-purple-400/30">
                              <TrendingUp className="w-4 h-4" aria-hidden="true" />
                              <span>{testimonial.metric}</span>
                            </div>

                            {/* Author Info */}
                            <div className="flex items-center gap-4" itemProp="author" itemScope itemType="https://schema.org/Person">
                              <div className="relative">
                                <img
                                  src={testimonial.image}
                                  alt={`${testimonial.name}, ${testimonial.role} at ${testimonial.company}`}
                                  className="w-12 h-12 rounded-full object-cover ring-2 ring-purple-400/30"
                                  loading="lazy"
                                  width="48"
                                  height="48"
                                  itemProp="image"
                                />
                                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center" aria-label="Active creator">
                                  <Play className="w-2 h-2 text-white fill-white" aria-hidden="true" />
                                </div>
                              </div>

                              <div className="flex-1">
                                <div className="font-bold text-lg text-gray-900 dark:text-white" itemProp="name">
                                  {testimonial.name}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-300" itemProp="jobTitle">
                                  {testimonial.role}
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  <span itemProp="worksFor" itemScope itemType="https://schema.org/Organization">
                                    <span itemProp="name">{testimonial.company}</span>
                                  </span>
                                  <span aria-hidden="true"> • </span>
                                  <span>{testimonial.videoViews} views</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Hidden itemReviewed for structured data */}
                          <div itemProp="itemReviewed" itemScope itemType="https://schema.org/SoftwareApplication" className="hidden">
                            <meta itemProp="name" content="NeamX AI Thumbnail Generator" />
                            <meta itemProp="applicationCategory" content="DesignApplication" />
                            <meta itemProp="operatingSystem" content="Web" />
                          </div>
                        </article>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full transition-all duration-300 bg-white/60 hover:bg-white/80 text-gray-900 backdrop-blur-sm border border-white/30 dark:bg-slate-700/80 dark:hover:bg-slate-600/80 dark:text-white dark:backdrop-blur-sm dark:border-slate-600/50 hover:scale-110 shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            aria-label="View previous testimonials"
            type="button"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full transition-all duration-300 bg-white/60 hover:bg-white/80 text-gray-900 backdrop-blur-sm border border-white/30 dark:bg-slate-700/80 dark:hover:bg-slate-600/80 dark:text-white dark:backdrop-blur-sm dark:border-slate-600/50 hover:scale-110 shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            aria-label="View next testimonials"
            type="button"
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        {/* Dots Indicator */}
        <nav className="flex justify-center gap-2 mt-8" role="tablist" aria-label="Testimonial slides">
          {Array.from({ length: totalSlides }, (_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${
                currentSlide === index
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 scale-125'
                  : 'bg-gray-300 hover:bg-gray-400 dark:bg-slate-600 dark:hover:bg-slate-500'
              }`}
              role="tab"
              aria-selected={currentSlide === index}
              aria-label={`Go to testimonial slide ${index + 1}`}
              type="button"
            />
          ))}
        </nav>

        {/* CTA Section */}
        <div className="text-center mt-12">
          <a 
            href="/dashboard" 
            className="inline-block"
            aria-label="Start creating AI-powered thumbnails with NeamX"
          >
            <button 
              className="group bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-4 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
              type="button"
            >
              <span className="flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5 animate-pulse" aria-hidden="true" />
                <span>Start Creating Thumbnails</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </span>
            </button>
          </a>
        </div>
      </div>
    </section>
  );
};

export default TestimonialCarousel;