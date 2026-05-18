'use client';

import React from 'react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import SubscriptionBadge from '@/app/customElements/SubscriptionBadge';
import { User } from 'lucide-react';

const UserProfile = () => {
    const { data: session } = useSession();
    const user = session?.user;

    return (
        <div className="p-5 sm:p-6">
            <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-[#FF2D87] to-[#ff6eb0] p-[2px]">
                        <div className="w-full h-full rounded-full bg-[#0f0f11] overflow-hidden">
                            {user?.image ? (
                                <Image
                                    className="w-full h-full rounded-full object-cover"
                                    src={user.image}
                                    width={64}
                                    height={64}
                                    alt={user?.name || 'Profile'}
                                    priority
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <User className="w-6 h-6 text-white/40" />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-base sm:text-lg font-bold text-white truncate">
                            {user?.name || 'User'}
                        </span>
                        <SubscriptionBadge />
                    </div>
                    <p className="text-sm text-white/40 truncate">
                        {user?.email || 'email@example.com'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;