'use client'
import React, { useEffect, useState } from 'react';
import { X, Lock, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface AuthPopupProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  redirectPath?: string;
}

const LoginPopup: React.FC<AuthPopupProps> = ({
  isOpen,
  onClose,
  title = "Authentication Required",
  message = "Please sign in to continue accessing this content.",
  redirectPath = "/login"
}) => {
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleLogin = () => {
    router.push(redirectPath);
    onClose();
  };

  const handleClose = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
  {/* Backdrop */}
  <div 
    className="absolute inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-md transition-all duration-300" 
    onClick={handleClose} 
  />
  
  {/* Modal */}
  <div className="relative w-full max-w-md mx-auto bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden transform transition-all duration-300 scale-100 opacity-100">
    {/* Close Button */}
    <button
      onClick={handleClose}
      className="absolute right-4 top-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 dark:bg-gray-800/50 dark:hover:bg-gray-800/70 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-all duration-200"
      aria-label="Close modal"
    >
      <X size={18} />
    </button>

    {/* Header */}
    <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 dark:from-blue-500 dark:via-blue-600 dark:to-indigo-600 px-6 py-8">
      <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"></div>
      <div className="relative flex items-center space-x-4">
        <div className="w-12 h-12 bg-white/20 dark:bg-white/30 rounded-2xl flex items-center justify-center backdrop-blur-sm">
          <Lock size={22} className="text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <p className="text-blue-100 dark:text-blue-200 text-sm mt-1 opacity-90">
            Secure authentication required
          </p>
        </div>
      </div>
    </div>

    {/* Content */}
    <div className="p-8">
      <div className="text-center space-y-6">
        <p className="text-gray-600 dark:text-gray-300 text-base leading-relaxed">
          {message}
        </p>
        
        <div className="space-y-4">
          <button
            onClick={handleLogin}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 dark:from-blue-500 dark:to-indigo-500 dark:hover:from-blue-600 dark:hover:to-indigo-600 text-white py-3.5 px-6 rounded-xl font-semibold shadow-lg hover:shadow-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:ring-offset-2 dark:focus:ring-offset-gray-900 transition-all duration-200 flex items-center justify-center space-x-2 group"
          >
            <span>Sign In</span>
            <ArrowRight 
              size={18} 
              className="group-hover:translate-x-0.5 transition-transform duration-200" 
            />
          </button>
          
          <button
            onClick={handleClose}
            className="w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 py-3.5 px-6 rounded-xl font-medium border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-gray-500 dark:focus:ring-gray-400 focus:ring-offset-2 dark:focus:ring-offset-gray-900 transition-all duration-200"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>

    {/* Bottom accent */}
    <div className="h-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-500 dark:via-indigo-500 dark:to-purple-500"></div>
  </div>
</div>
  );
};

export default LoginPopup;