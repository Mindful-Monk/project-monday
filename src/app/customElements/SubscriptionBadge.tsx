import React from 'react';
import { useSession } from 'next-auth/react';

export default function SubscriptionBadge() {
  const { data: session } = useSession();
  const user = session?.user;

  return (
    <div className="flex items-center justify-center ml-3">
      <div className="relative inline-flex items-center px-2 bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-md  rounded-sm shadow-2xl">
        {/* Glass reflection effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-sm"></div>

        {/* Inner glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-sm"></div>

        {/* Content */}
        <div className="relative flex items-center">
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-300 bg-clip-text text-transparent font-bold text-sm tracking-wide">
            {user?.subscriptionPlan}
          </span>
        </div>

        {/* Outer glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-sm blur-lg -z-10"></div>
      </div>
    </div>
  );
}