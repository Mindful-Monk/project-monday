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
      videoViews: "2.3M"
    },
    {
      content: "My client content looks 10x more polished now. This AI thumbnail maker is a game-changer for social media managers.",
      name: "Lena Ortiz",
      role: "Instagram Reels Coach",
      company: "SocialGrowth",
      image: "/testimonials/testimonial4.jpg",
      rating: 5,
      metric: "10x more polished",
      videoViews: "1.8M"
    },
    {
      content: "Thumbnails that pop, titles that hook, and I didn't have to touch Photoshop. NeamX AI is all I need for viral content.",
      name: "Chris Dawson",
      role: "Gaming Streamer",
      company: "GameStream Pro",
      image: "/testimonials/testimonial6.jpg",
      rating: 5,
      metric: "Zero Photoshop needed",
      videoViews: "5.2M"
    },
    {
      content: "I launched my YouTube channel using NeamX AI thumbnail generator. First 5 videos hit over 10K views — the results speak for themselves.",
      name: "Riya Mehta",
      role: "Personal Finance Creator",
      company: "MoneyWise",
      image: "/testimonials/testimonial2.jpg",
      rating: 5,
      metric: "10K+ views per video",
      videoViews: "892K"
    },
    {
      content: "I've tried all the AI thumbnail tools. NeamX stands out with speed, accuracy, and creativity that drives real engagement.",
      name: "Daniel Okoye",
      role: "AI & Productivity Influencer",
      company: "ProductivityHub",
      image: "/testimonials/testimonial1.jpg",
      rating: 5,
      metric: "Best AI accuracy",
      videoViews: "3.1M"
    },
    {
      content: "AI thumbnail creation is the future. NeamX gave my music content the professional edge it needed to go viral.",
      name: "Ethan Brooks",
      role: "Indie Musician",
      company: "MusicViral",
      image: "/testimonials/testimonial3.jpg",
      rating: 5,
      metric: "Professional edge",
      videoViews: "1.5M"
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

  const goToSlide = (index: any) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };

  const renderStars = (rating: any) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  const currentTestimonials = testimonials.slice(
    currentSlide * itemsPerSlide,
    (currentSlide + 1) * itemsPerSlide
  );

  return (
    <section
      className="w-full py-16 px-4 transition-all duration-500  "
      aria-label="Customer testimonials for NeamX AI thumbnail generator"
    >
      {/* SEO Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "NeamX AI Thumbnail Generator Reviews",
            "description": "Customer testimonials and reviews for NeamX AI thumbnail maker",
            "itemListElement": testimonials.map((testimonial, index) => ({
              "@type": "Review",
              "position": index + 1,
              "reviewRating": {
                "@type": "Rating",
                "ratingValue": testimonial.rating,
                "bestRating": 5
              },
              "author": {
                "@type": "Person",
                "name": testimonial.name,
                "jobTitle": testimonial.role
              },
              "reviewBody": testimonial.content
            }))
          })
        }}
      />


      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
            Loved by <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Content Creators
            </span>
          </h2>

          <p className="text-xl md:text-2xl mb-6 text-gray-700 dark:text-gray-300">
            Join 450,000+ creators using NeamX AI thumbnail generator
          </p>

          {/* Trust Indicators */}
          <div className="flex justify-center items-center gap-8 mb-8">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-600" />
              <span className="font-semibold text-gray-900 dark:text-white">
                50K+ Reviews
              </span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-gray-900 dark:text-white">
                300% More Clicks
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold text-gray-900 dark:text-white">
                4.9/5 Rating
              </span>
            </div>
          </div>
        </div>

        {/* Carousel Container */}
        <div className="relative">
          {/* Main Carousel */}
          <div className="overflow-hidden rounded-2xl">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {Array.from({ length: totalSlides }, (_, slideIndex) => (
                <div key={slideIndex} className="w-full flex-shrink-0">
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
                          {/* Glassmorphism Overlay */}
                          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 dark:from-purple-400/10 dark:to-blue-400/10" />

                          {/* Content */}
                          <div className="relative z-10">
                            {/* Rating */}
                            <div className="flex items-center gap-1 mb-4" itemProp="reviewRating">
                              {renderStars(testimonial.rating)}
                            </div>

                            {/* Testimonial Content */}
                            <blockquote className="text-lg md:text-xl mb-6 leading-relaxed text-gray-800 dark:text-gray-100" itemProp="reviewBody">
                              "{testimonial.content}"
                            </blockquote>

                            {/* Metric Highlight */}
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold mb-4 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 border border-purple-200 dark:from-purple-500/20 dark:to-blue-500/20 dark:text-purple-300 dark:border-purple-400/30">
                              <TrendingUp className="w-4 h-4" />
                              {testimonial.metric}
                            </div>

                            {/* Author Info */}
                            <div className="flex items-center gap-4" itemProp="author" itemScope itemType="https://schema.org/Person">
                              <div className="relative">
                                <img
                                  src={testimonial.image}
                                  alt={`${testimonial.name} - ${testimonial.role}`}
                                  className="w-12 h-12 rounded-full object-cover ring-2 ring-purple-400/30"
                                  loading="lazy"
                                  itemProp="image"
                                />
                                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                                  <Play className="w-2 h-2 text-white fill-white" />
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
                                  {testimonial.company} • {testimonial.videoViews} views
                                </div>
                              </div>
                            </div>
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
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full transition-all duration-300 bg-white/60 hover:bg-white/80 text-gray-900 backdrop-blur-sm border border-white/30 dark:bg-slate-700/80 dark:hover:bg-slate-600/80 dark:text-white dark:backdrop-blur-sm dark:border-slate-600/50 hover:scale-110 shadow-lg"
            aria-label="Previous testimonials"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full transition-all duration-300 bg-white/60 hover:bg-white/80 text-gray-900 backdrop-blur-sm border border-white/30 dark:bg-slate-700/80 dark:hover:bg-slate-600/80 dark:text-white dark:backdrop-blur-sm dark:border-slate-600/50 hover:scale-110 shadow-lg"
            aria-label="Next testimonials"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Dots Indicator */}
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: totalSlides }, (_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${currentSlide === index
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 scale-125'
                  : 'bg-gray-300 hover:bg-gray-400 dark:bg-slate-600 dark:hover:bg-slate-500'
                }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* CTA Section */}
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
    </section>
  );
};

export default TestimonialCarousel;