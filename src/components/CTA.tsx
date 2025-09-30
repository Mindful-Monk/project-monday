import { ArrowRight, Sparkles } from 'lucide-react'
import React from 'react'

const CTA = () => {
  return (
    <div className="text-center mt-24 pt-16  md:mx-20 border-gray-200/50 dark:border-slate-700/50">
    <div className="relative overflow-hidden rounded-3xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-lg border border-white/30 dark:border-slate-700/30 p-12 px-4 lg:p-16 shadow-2xl">
      {/* Background Pattern */}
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
  </div>
  )
}

export default CTA