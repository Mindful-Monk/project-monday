import React from 'react';
import { useSession } from 'next-auth/react';
import { Lock } from 'lucide-react';
import Link from 'next/link';

interface LockBadgeProps {
    showOnlyFor?: string; // e.g., 'Basic' - only show badge for this plan
}

export default function LockBadge({ showOnlyFor = 'Basic' }: LockBadgeProps) {
    const { data: session } = useSession();
    const userPlan = (session?.user as any)?.subscriptionPlan;

    // Only show if user is on the specified plan
    if (userPlan !== showOnlyFor) {
        return null;
    }

    return (
        <Link href="/pricing" className="inline-flex items-center align-middle">
            <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-md bg-zinc-900/80 border border-purple-500/40 shadow-[0_0_8px_-2px_rgba(168,85,247,0.4)] cursor-pointer hover:bg-zinc-800/80 hover:border-purple-400/60 transition-all">
                <Lock className="w-3 h-3 text-purple-400" />
            </span>
        </Link>
    );
}