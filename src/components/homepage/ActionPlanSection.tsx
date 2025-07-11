import React, { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, Download, Upload, Zap, Users, Star, TrendingUp } from 'lucide-react';

const ActionPlanSection = () => {
    const [hoveredStep, setHoveredStep] = useState<number | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const steps = [
        {
            id: 1,
            icon: Upload,
            title: "Enter Your Title",
            description: "Simply paste your video title and watch our AI analyze the perfect thumbnail style for maximum engagement.",
            highlight: "AI-Powered Analysis",
            color: "from-purple-500 to-blue-500"
        },
        {
            id: 2,
            icon: Sparkles,
            title: "Customize with AI",
            description: "Upload your photo, choose from trending styles, and let our advanced AI create thumb-stopping designs in seconds.",
            highlight: "Smart Customization",
            color: "from-blue-500 to-cyan-500"
        },
        {
            id: 3,
            icon: Download,
            title: "Download & Go Viral",
            description: "Get your high-resolution, click-worthy thumbnail instantly. Optimized for YouTube's algorithm and viewer psychology.",
            highlight: "Instant Results",
            color: "from-cyan-500 to-purple-500"
        }
    ];

    const stats = [
        { icon: Users, value: "400K+", label: "Creators Trust Us" },
        { icon: TrendingUp, value: "700K+", label: "Thumbnails Generated" },
        { icon: Star, value: "4.9/5", label: "Average Rating" }
    ];

    return (
        <section className="relative py-20 px-4 overflow-hidden">
            {/* Animated Background Elements */}
            {/* <div className="absolute inset-0 bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-blue-900/20"></div> */}

            {/* Floating Glassmorphism Orbs */}
            <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-purple-400/30 to-blue-400/30 rounded-full blur-xl animate-pulse"></div>
            <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-blue-400/20 to-cyan-400/20 rounded-full blur-xl animate-pulse delay-1000"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-gradient-to-r from-purple-300/10 to-blue-300/10 rounded-full blur-2xl animate-pulse delay-500"></div>

            <div className="relative ">
                {/* Header Section */}
                <div className={`text-center mb-16 transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 dark:bg-gray-800/80 border border-white/20 backdrop-blur-sm shadow-lg mb-6">
                        <Zap className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                            Most Popular AI Thumbnail Maker
                        </span>
                    </div>

                    <h2 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                        Get Your Perfect{' '}
                        <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
                            AI Thumbnail
                        </span>
                        <br />
                        in 3 Simple Steps
                    </h2>

                    <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
                        Join thousands of content creators who boost their click-through rates by up to 300% with our AI thumbnail generator
                    </p>

                    {/* Stats Bar */}
                    <div className="flex flex-wrap justify-center gap-8 mt-10">
                        {stats.map((stat, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-md border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                            >
                                <stat.icon className="w-5 h-5 text-purple-600" />
                                <div className="text-left">
                                    <div className="font-bold text-lg text-gray-900 dark:text-white">{stat.value}</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Steps Section */}
                <div className="grid md:grid-cols-3 gap-8 lg:gap-12 mb-16">
                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        return (
                            <div
                                key={step.id}
                                className={`group relative transform transition-all duration-700 hover:scale-105 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
                                    }`}
                                style={{ transitionDelay: `${index * 200}ms` }}
                                onMouseEnter={() => setHoveredStep(step.id)}
                                onMouseLeave={() => setHoveredStep(null)}
                            >
                                {/* Glassmorphism Card */}
                                <div className="relative p-8 rounded-3xl bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl border border-white/20 shadow-2xl hover:shadow-3xl transition-all duration-500 overflow-hidden">
                                    {/* Animated Border Gradient */}
                                    <div className={`absolute inset-0 rounded-3xl bg-gradient-to-r ${step.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>

                                    {/* Step Number with Glassmorphism */}
                                    <div className="relative mb-6">
                                        <div className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-r ${step.color} p-0.5 shadow-lg`}>
                                            <div className="w-full h-full rounded-2xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm flex items-center justify-center">
                                                <Icon  />
                                            </div>
                                        </div>
                                        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 flex items-center justify-center text-white text-sm font-bold shadow-lg">
                                            {step.id}
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="text-center">
                                        <div className="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/50 dark:to-blue-900/50 text-xs font-semibold text-purple-700 dark:text-purple-300 mb-4">
                                            {step.highlight}
                                        </div>

                                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:to-blue-600 group-hover:bg-clip-text transition-all duration-300">
                                            {step.title}
                                        </h3>

                                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                                            {step.description}
                                        </p>
                                    </div>

                                    {/* Hover Effect Glow */}
                                    <div className={`absolute inset-0 rounded-3xl transition-opacity duration-500 ${hoveredStep === step.id ? 'opacity-100' : 'opacity-0'
                                        }`}>
                                        <div className={`absolute inset-0 rounded-3xl bg-gradient-to-r ${step.color} opacity-5 blur-xl`}></div>
                                    </div>
                                </div>

                                {/* Connecting Arrow (Desktop Only) */}
                                {index < steps.length - 1 && (
                                    <div className="hidden md:block absolute top-1/2 -right-6 lg:-right-8 transform -translate-y-1/2 z-10">
                                        <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                            <ArrowRight className="w-5 h-5 lg:w-6 lg:h-6 text-purple-600 animate-pulse" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* CTA Section */}
                <div className={`text-center transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`} style={{ transitionDelay: '800ms' }}>
                    <div className="relative inline-block">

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

            {/* SEO-optimized structured data would be added via JSON-LD in the actual implementation */}
        </section>
    );
};

export default ActionPlanSection;