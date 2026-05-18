import React from 'react';
import Link from 'next/link';
import { RefreshCw, ArrowRight } from 'lucide-react';

export const SubscriptionExpiredMessage = () => {
    return (
        <div className='my-8 max-w-2xl mx-auto px-3 md:px-4 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out'>
            <div
                className='relative rounded-2xl overflow-hidden border border-[#FF2D87]/20 bg-[#141414]'
                style={{ boxShadow: '0 0 0 1px rgba(255,45,135,0.08), 0 0 40px rgba(255,45,135,0.04)' }}
            >
                <div className='absolute top-0 right-0 w-48 h-48 bg-[#FF2D87]/[0.04] rounded-full blur-[60px] pointer-events-none' />
                <div className='relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 md:p-6'>
                    <div className='shrink-0 w-10 h-10 rounded-xl bg-[#FF2D87]/10 border border-[#FF2D87]/20 flex items-center justify-center'>
                        <RefreshCw className='w-4 h-4 text-[#FF4D9E]' />
                    </div>
                    <div className='flex-1 min-w-0'>
                        <p className='text-sm font-semibold text-white mb-0.5'>Your plan has expired.</p>
                        <p className='text-xs text-[#A1A1AA] leading-relaxed'>Renew to continue generating thumbnails.</p>
                    </div>
                    <Link href='/pricing' className='shrink-0 w-full sm:w-auto'>
                        <button className='w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#FF2D87] hover:bg-[#FF4D9E] text-white text-sm font-semibold transition-all duration-200 shadow-lg shadow-[#FF2D87]/20 active:scale-[0.98]'>
                            Renew Plan
                            <ArrowRight className='w-3.5 h-3.5' />
                        </button>
                    </Link>
                </div>
            </div>
        </div>
    );
};
