'use client'

import { ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState, useEffect } from "react"

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navigationItems = [
    { href: '/pricing', label: 'Pricing', ariaLabel: 'View pricing plans' },
    { href: '/about', label: 'About', ariaLabel: 'Learn about us' },
    { href: '/contact', label: 'Contact', ariaLabel: 'Contact us' }
  ]

  return (
    <header 
      className={`
        fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out
        ${isScrolled 
          ? 'backdrop-blur-md bg-white/70 dark:bg-gray-900/70 shadow-lg shadow-black/5 dark:shadow-white/5' 
          : 'backdrop-blur-sm bg-transparent'
        }
        
      `}
      role="banner"
    >
      <nav 
        className=" px-4 sm:px-6 lg:px-20" 
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo Section */}
          <Link
            href="/"
            className="flex items-center gap-1 group transition-transform duration-200 hover:scale-105"
            aria-label="NeamX - Go to homepage"
          >
            <h1 className="text-xl md:text-3xl font-extrabold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
              Neam
            </h1>
            <div className="relative">
              <Image
                className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 transition-transform duration-200 group-hover:rotate-12"
                width={40}
                height={40}
                src="/logo1.png"
                alt="Neam logo"
                priority
              />
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
            </div>
          </Link>

          {/* CTA Button & Mobile Menu */}
          <div className="flex items-center gap-10">

            {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="relative px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-200 rounded-lg hover:bg-white/50 dark:hover:bg-gray-800/50 group"
                aria-label={item.ariaLabel}
              >
                {item.label}
                <span className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 group-hover:w-full group-hover:left-0 transition-all duration-200"></span>
              </Link>
            ))}
          </div>
            
            {/* Get Started Button */}
            <a href="/dashboard">
            <button className="group bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-3 px-5 rounded-full md:text-base text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
              <span className="flex items-center justify-center gap-2">
                Create Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          </a>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden relative w-10 h-10 rounded-lg bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border border-gray-200/20 dark:border-gray-700/20 flex items-center justify-center hover:bg-white/70 dark:hover:bg-gray-800/70 transition-all duration-200"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-expanded={isMobileMenuOpen}
              aria-label="Toggle mobile menu"
            >
              <div className="w-5 h-5 flex flex-col justify-center items-center">
                <span className={`w-4 h-0.5 bg-gray-600 dark:bg-gray-300 transition-all duration-200 ${isMobileMenuOpen ? 'rotate-45 translate-y-0.5' : ''}`}></span>
                <span className={`w-4 h-0.5 bg-gray-600 dark:bg-gray-300 transition-all duration-200 mt-1 ${isMobileMenuOpen ? 'opacity-0' : ''}`}></span>
                <span className={`w-4 h-0.5 bg-gray-600 dark:bg-gray-300 transition-all duration-200 mt-1 ${isMobileMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></span>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`lg:hidden transition-all duration-300 ease-in-out ${isMobileMenuOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
          <div className="py-4 space-y-2 bg-white/50 dark:bg-gray-900/50 backdrop-blur-md rounded-2xl mt-2 border border-gray-200/20 dark:border-gray-700/20">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block px-6 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/50 dark:hover:bg-gray-800/50 transition-all duration-200 rounded-lg mx-2"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label={item.ariaLabel}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Header