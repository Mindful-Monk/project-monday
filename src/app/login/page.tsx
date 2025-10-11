'use client'

import { useEffect, useState } from 'react'
import { signIn } from 'next-auth/react'
import Head from 'next/head'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'

const LoginPage = () => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <>
      {/* SEO Meta Tags */}
      <Head>
        <title>Login to NeamX - AI-Powered Content Creation Platform for YouTubers</title>
        <meta name="description" content="Join thousands of YouTubers using NeamX to create stunning content with AI. Sign in to access powerful design tools, video templates, and creative resources." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta property="og:title" content="NeamX - AI for YouTube Content Creators" />
        <meta property="og:description" content="Transform your YouTube content with AI-powered design tools" />
        <meta name="keywords" content="YouTube, content creation, AI design, video thumbnails, creator tools" />
      </Head>

      <div className="h-screen flex justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-black dark:via-black dark:to-purple-900/20 relative overflow-hidden">
        
        {/* Header */}
        <header className=" absolute md:left-15 top-10 md:top-0  p-4 md:p-5">
            <Link href="/" className="inline-flex items-center gap-1 group transition-transform hover:scale-105"aria-label="NeamX - Go to homepage"
                        >
                            <h1 className="text-3xl md:text-3xl font-extrabold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
                                          Neam
                                        </h1>
                                        <div className="relative">
                                          <Image
                                            className="w-10 h-10 sm:w-7 sm:h-7 lg:w-10 lg:h-10 transition-transform duration-200 group-hover:rotate-12"
                                            width={40}
                                            height={40}
                                            src="/logo.webp"
                                            alt="NeamX logo"
                                            priority
                                          />
                                          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                                        </div>
            </Link>
        </header>

        {/* Main Content */}
        <main className="flex flex-col lg:flex-row h-screen items-center justify-center my-auto px-4 md:px-6 lg:px-8">
          <div className="w-full max-w-md">
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-8 md:p-10">
              
              {/* Card Header */}
              <div className="text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  Welcome
                </h2>
                <p className="text-gray-600 dark:text-gray-300">
                  Sign in to continue creating amazing content
                </p>
              </div>

              {/* Login Button */}
              <div className="space-y-4">
                <Button 
                  onClick={() => signIn('google')} 
                  className="w-full h-12 bg-white hover:bg-gray-50 dark:hover:bg-gray-300 text-gray-900 border border-gray-300 dark:border-gray-600 rounded-xl font-semibold text-base transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Image width={30} height={30} src="/google.svg" alt="Google" className="mr-2" />
                  Continue with Google
                </Button>
              </div>

              {/* Terms */}
              <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-6 leading-relaxed">
                By continuing, you agree to our{' '}
                <Link 
                  href="/terms&conditions" 
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 underline underline-offset-2 transition-colors"
                >
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link 
                  href="/privacy-policy" 
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 underline underline-offset-2 transition-colors"
                >
                  Privacy Policy
                </Link>.
              </p>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className=" absolute bottom-0 text-center py-6 text-sm text-gray-500 dark:text-gray-400">
          <p>&copy; 2025 NeamX. Empowering creators worldwide.</p>
        </footer>
      </div>
    </>
  )
}

export default LoginPage
