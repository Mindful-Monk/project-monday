'use client';

import React from 'react';
import { SunMoon } from 'lucide-react';
import DarkModeBtn from '../DarkModeBtn';

const ThemeSwitch = () => {
    return (
        <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
            <div className="space-y-3 sm:space-y-4">
                <div
                    className="bg-white w-full dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-6 transition-all duration-200 group cursor-pointer hover:shadow-lg hover:border-blue-500 dark:hover:border-blue-400"
                    aria-label="Switch theme"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                        <div className="flex items-start gap-3 sm:gap-4 flex-1">
                            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg p-2.5 sm:p-3 flex-shrink-0">
                                <SunMoon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base truncate">
                                        Switch Theme
                                    </h3>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                                    <span className="flex items-center gap-1">
                                        Switch between light and dark mode
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4 sm:flex-col sm:items-end sm:gap-1">
                            <span className={`text-xs sm:text-sm font-medium flex-shrink-0 flex items-center gap-1.5 'text-blue-600 dark:text-blue-400 group-hover:underline `}>
                                <DarkModeBtn />
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
        @keyframes slide-down {
          from {
            transform: translateY(-10px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .animate-slide-down {
          animation: slide-down 0.3s ease-out;
        }
      `}</style>
        </div>
    );
};

export default ThemeSwitch;