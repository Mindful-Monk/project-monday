import { ShieldCheck } from 'lucide-react';
import React from 'react';

const PaymentMethodsSection = ({ paymentMethods }: any) => {

  return (
    <div className="flex flex-col items-center justify-center px-4">
      <div className="relative">
        <div className="relative ">
          {/* Payment methods — inline strip */}
          <div className="flex flex-wrap items-center justify-center gap-3 md:gap-5 mb-5">
            {paymentMethods.map((method: any) => (
              <div
                key={method.name}
                className="group relative transition-all duration-300 hover:scale-110 hover:-translate-y-1"
              >
                <div className={`
                  relative w-14 h-10 md:w-18 md:h-12 rounded-xl
                  bg-white/[0.06] backdrop-blur-sm border border-white/[0.08]
                  flex items-center justify-center
                  transition-all duration-300
                  hover:bg-white/[0.1] hover:border-white/[0.15]
                  ${method.bgClass}
                `}>
                  <img
                    src={method.logo}
                    alt={method.name}
                    className="w-7 h-7 md:w-8 md:h-8 object-contain"
                  />
                </div>

                {/* Tooltip */}
                <div className="absolute -bottom-7 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-zinc-900 border border-white/10 text-white text-[10px] px-2 py-0.5 rounded-md whitespace-nowrap">
                    {method.name}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* "And more" */}
          <div className="text-center mb-6">
            <p className="text-zinc-600 text-xs font-medium flex items-center justify-center gap-2">
              <span className="w-6 h-px bg-zinc-800" />
              and more
              <span className="w-6 h-px bg-zinc-800" />
            </p>
          </div>


        </div>
      </div>
    </div>
  );
};

export default PaymentMethodsSection;