'use client';

import React from 'react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { Sparkles } from 'lucide-react';
import SubscriptionBadge from '@/app/customElements/SubscriptionBadge';

const UserProfile = () => {
    const { data: session } = useSession();
    const user = session?.user;

    return (
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 mb-8">
            <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-6 shadow-lg border border-gray-300 dark:border-gray-700">
                <div className="flex items-center justify-between gap-4">
                    {/* Left side: Avatar and user info */}
                    <div className='flex items-center gap-4'>
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-1 flex-shrink-0">
                            <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 p-0.5">
                                <Image
                                    className="w-full h-full rounded-full object-cover"
                                    src={user?.image || "/logo.png"}
                                    width={80}
                                    height={80}
                                    alt={user?.name || "Profile"}
                                    priority
                                />
                            </div>
                        </div>
                        <div className="min-w-0">
                            <span className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white truncate mb-1 flex items-center gap-2">
                                {user?.name || "User"}
                                <SubscriptionBadge />
                            </span>
                            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 truncate">
                                {user?.email || "email@example.com"}
                            </p>
                        </div>
                    </div>

                    {/* Right side: Credits badge */}
                    {/* <div className="flex-shrink-0">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-500/20 dark:to-orange-500/20 rounded-full border border-amber-300 dark:border-amber-500/30">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            <span className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                                {user?.credits || 0} credits
                            </span>
                        </div>
                    </div> */}
                </div>
            </div>
        </div>
    );
};

export default UserProfile;