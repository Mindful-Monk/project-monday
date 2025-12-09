import React from 'react';
import Link from 'next/link';
import { CreditCard, ArrowRight, AlertTriangle } from 'lucide-react';

export const SubscriptionExpiredMessage = () => {
    return (
        <div className='my-10 max-w-4xl mx-auto px-4 animate-in fade-in slide-in-from-bottom-6 duration-700 ease-out'>
            <div className='relative group rounded-3xl p-[1px] overflow-hidden'>
                {/* 1. Animated Border Gradient - customized for error/warning */}
                <div className='absolute inset-0 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50 group-hover:opacity-100 blur-sm transition-opacity duration-500 animate-[spin_4s_linear_infinite]' />
                <div className='absolute inset-0 bg-gradient-to-r from-red-500/20 via-orange-500/20 to-pink-500/20 blur-xl transition-all duration-500 group-hover:blur-2xl' />

                {/* 2. Main Card Content */}
                <div className='relative bg-[#0F0F16]/90 backdrop-blur-2xl rounded-[23px] p-6 md:p-8 border border-white/5 shadow-2xl overflow-hidden'>

                    {/* Ambient Background Glows */}
                    <div className='absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full blur-[80px] -mr-16 -mt-16 pointer-events-none' />
                    <div className='absolute bottom-0 left-0 w-40 h-40 bg-orange-600/10 rounded-full blur-[60px] -ml-10 -mb-10 pointer-events-none' />

                    {/* Grid Pattern Overlay */}
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.03] pointer-events-none" />

                    <div className='relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left'>

                        {/* 3. The 3D Icon Container */}
                        <div className='shrink-0 relative group/icon'>
                            <div className='absolute inset-0 bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl blur-lg opacity-40 group-hover/icon:opacity-60 transition-opacity' />
                            <div className='relative w-16 h-16 bg-gradient-to-br from-[#1a1a24] to-[#0f0f16] border border-white/10 rounded-2xl flex items-center justify-center shadow-inner'>
                                <AlertTriangle className='w-8 h-8 text-red-500 fill-red-500/20 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]' />
                            </div>
                        </div>

                        <div className='flex-1 space-y-3'>
                            <div className='flex flex-col md:flex-row md:items-center gap-2 md:gap-3 justify-center md:justify-start'>
                                <h4 className='text-2xl font-bold text-white '>
                                    Subscription Expired
                                </h4>
                            </div>

                            <p className='text-slate-400 text-base leading-relaxed max-w-xl mx-auto md:mx-0'>
                                Your subscription plan has expired. Please <span className="text-red-300 font-medium">renew your subscription</span> to continue using premium features.
                            </p>
                        </div>

                        {/* 4. The Action Button */}
                        <div className='shrink-0 pt-2 md:pt-0'>
                            <Link href='/pricing'>
                                <button className='group/btn relative overflow-hidden bg-white text-black font-bold px-8 py-4 rounded-xl transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(239,68,68,0.4)] hover:scale-105 active:scale-95'>
                                    {/* Shine Effect */}
                                    <div className="absolute inset-0 -translate-x-full group-hover/btn:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent z-20" />

                                    <div className='relative z-10 flex items-center gap-3'>
                                        <CreditCard className='w-4 h-4 text-red-600' />
                                        <span>Renew Now</span>
                                        <ArrowRight className='w-4 h-4 text-black group-hover/btn:translate-x-1 transition-transform duration-300' />
                                    </div>
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
