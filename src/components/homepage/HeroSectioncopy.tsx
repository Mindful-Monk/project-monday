import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Play, TrendingUp, Users, DollarSign } from 'lucide-react';

const HeroSection = () => {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Check for system preference
    if (typeof window !== 'undefined') {
      const darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDark(darkMode);
    }
  }, []);

  const toggleDarkMode = () => setIsDark(!isDark);

  const testimonials = [
    { name: "Sarah K.", avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150&h=150&fit=crop&crop=face" },
    { name: "Mike R.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face" },
    { name: "Lisa M.", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face" }
  ];

  const stats = [
    { icon: Play, label: "Views", value: "3.6M", color: "text-blue-500" },
    { icon: DollarSign, label: "Revenue", value: "$200K", color: "text-green-500" },
    { icon: Users, label: "Subscribers", value: "122K", color: "text-purple-500" }
  ];

  if (!mounted) return null;

  return (
    <div className={`min-h-screen transition-colors duration-300`}>
      {/* Dark mode toggle */}
      <button
        onClick={toggleDarkMode}
        className="fixed top-4 right-4 z-50 p-2 rounded-full bg-white  shadow-lg hover:shadow-xl transition-all duration-200"
      >
        {isDark ? '☀️' : '🌙'}
      </button>

      <div className="container mx-auto px-4 py-8 lg:py-16">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex-1 space-y-8"
          >
            {/* Testimonials */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="flex items-center space-x-4"
            >
              <div className="flex -space-x-2">
                {testimonials.map((person, index) => (
                  <motion.img
                    key={index}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.1, type: "spring", stiffness: 200 }}
                    src={person.avatar}
                    alt={person.name}
                    className="w-10 h-10 rounded-full border-2 border-white dark:border-gray-700 shadow-lg"
                  />
                ))}
              </div>
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, rotate: -180 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    transition={{ delay: 0.5 + i * 0.1, type: "spring" }}
                  >
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  </motion.div>
                ))}
              </div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-sm text-gray-600 dark:text-gray-300"
              >
                Trusted by over 400,000+ creators
              </motion.p>
            </motion.div>

            {/* Main Heading */}
            <div className="space-y-4">
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight"
              >
                Create{' '}
                <motion.span
                  initial={{ backgroundPosition: '200% 50%' }}
                  animate={{ backgroundPosition: '0% 50%' }}
                  transition={{ delay: 1, duration: 1.5, ease: "easeInOut" }}
                  className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-clip-text text-transparent bg-[length:200%_100%]"
                >
                  Viral Thumbnails
                </motion.span>
                <br />
                in Seconds
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-md leading-relaxed"
              >
                Stop wasting time on design. Turn your video titles into click-worthy thumbnails that get more views.
              </motion.p>
            </div>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)" }}
                whileTap={{ scale: 0.95 }}
                className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl shadow-lg transition-all duration-300 overflow-hidden"
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />
                <span className="relative flex items-center space-x-2">
                  <span>Create My Viral Thumbnail</span>
                  <motion.div
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  >
                    →
                  </motion.div>
                </span>
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Right Side - Animated Illustration */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex-1 relative max-w-lg mx-auto lg:mx-0"
          >
            {/* Background Gradient */}
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 rounded-3xl opacity-20 blur-3xl"
            />
            
            {/* Main Character */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8, type: "spring" }}
              className="relative z-10 bg-gradient-to-br from-green-300 to-green-500 rounded-3xl p-8 shadow-2xl"
            >
              {/* Character Image */}
              <motion.img
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.6 }}
                src="https://images.unsplash.com/photo-1556157382-97eda2d62296?w=400&h=500&fit=crop&crop=face"
                alt="Success Story"
                className="w-48 h-60 object-cover rounded-2xl shadow-xl mx-auto"
              />
              
              {/* Floating Stats */}
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ 
                    delay: 1 + index * 0.2, 
                    type: "spring", 
                    stiffness: 200,
                    damping: 10
                  }}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className={`absolute ${
                    index === 0 ? 'top-4 right-4' : 
                    index === 1 ? 'top-16 -right-8' : 
                    'bottom-16 -left-8'
                  } bg-white dark:bg-gray-800 rounded-xl px-4 py-2 shadow-lg border border-gray-100 dark:border-gray-700`}
                >
                  <div className="flex items-center space-x-2">
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                      className={`p-1 rounded-full ${
                        index === 0 ? 'bg-blue-100 dark:bg-blue-900' :
                        index === 1 ? 'bg-green-100 dark:bg-green-900' :
                        'bg-purple-100 dark:bg-purple-900'
                      }`}
                    >
                      <stat.icon className={`w-4 h-4 ${stat.color}`} />
                    </motion.div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
                      <motion.p
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 1.2 + index * 0.2, type: "spring" }}
                        className="font-bold text-gray-900 dark:text-white"
                      >
                        {stat.value}
                      </motion.p>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* Trending Arrow */}
              <motion.div
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ delay: 1.5, duration: 1.5, ease: "easeInOut" }}
                className="absolute -bottom-4 -right-4"
              >
                <svg width="60" height="60" viewBox="0 0 60 60" className="text-green-500">
                  <motion.path
                    d="M10 50 L50 10"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <motion.path
                    d="M35 10 L50 10 L50 25"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.div>

              {/* Floating Particles */}
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0],
                    y: [0, -30, -60],
                    x: [0, Math.random() * 40 - 20, Math.random() * 80 - 40]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: i * 0.5,
                    ease: "easeOut"
                  }}
                  className={`absolute w-2 h-2 rounded-full ${
                    i % 3 === 0 ? 'bg-yellow-400' :
                    i % 3 === 1 ? 'bg-blue-400' : 'bg-purple-400'
                  }`}
                  style={{
                    left: `${20 + i * 10}%`,
                    top: `${30 + i * 5}%`
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;