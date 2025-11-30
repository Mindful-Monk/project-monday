import React from 'react';

const PaymentMethodsSection = ({ paymentMethods }: any) => {

  return (
    <div className="flex flex-col items-center justify-center py-6 px-4">
      {/* Main container with glassmorphism effect */}
      <div className="relative">
        {/* Glassmorphism background */}
        {/* <div className="absolute inset-0 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl"></div> */}

        {/* Content */}
        <div className="relative p-8 md:p-12">
          {/* Title */}
          {/* <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Secure Payment Methods
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base">
              We support all major payment platforms for your convenience
            </p>
          </div> */}

          {/* Payment methods grid */}
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 mb-6">
            {paymentMethods.map((method: any, index: any) => (
              <div
                key={method.name}
                className="group relative transition-all duration-300 hover:scale-110 hover:-translate-y-1"
              >
                {/* Glassmorphism card */}
                <div className={`
                  relative w-16 h-12 md:w-20 md:h-14 rounded-xl
                  bg-white dark:bg-white/10 backdrop-blur-md border border-gray-200 dark:border-white/20
                  flex items-center justify-center
                  shadow-lg hover:shadow-xl
                  transition-all duration-300
                  hover:bg-gray-50 dark:hover:bg-white/15 hover:border-gray-300 dark:hover:border-white/30
                  ${method.bgClass}
                `}>
                  {/* Logo */}
                  <img
                    src={method.logo}
                    alt={method.name}
                    className="w-8 h-8 md:w-10 md:h-10 object-contain filter drop-shadow-sm"
                  />

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/5 dark:from-white/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                {/* Tooltip */}
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="bg-gray-900 dark:bg-black/80 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-md whitespace-nowrap">
                    {method.name}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* "And more" text */}
          <div className="text-center">
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium flex items-center justify-center gap-2">
              <span className="w-8 h-px bg-gradient-to-r from-transparent to-gray-300 dark:to-gray-400"></span>
              and many more
              <span className="w-8 h-px bg-gradient-to-l from-transparent to-gray-300 dark:to-gray-400"></span>
            </p>
          </div>

          {/* Security badges */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-xs">
              <div className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full animate-pulse"></div>
              <span>SSL Secured</span>
            </div>
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-xs">
              <div className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full animate-pulse"></div>
              <span>256-bit Encryption</span>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        {/* <div className="absolute -top-4 -left-4 w-8 h-8 bg-gradient-to-br from-blue-500/30 to-purple-600/30 rounded-full blur-sm"></div>
        <div className="absolute -bottom-4 -right-4 w-6 h-6 bg-gradient-to-br from-pink-500/30 to-red-600/30 rounded-full blur-sm"></div> */}
      </div>
    </div>
  );
};

export default PaymentMethodsSection;