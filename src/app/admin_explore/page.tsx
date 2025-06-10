'use client';

import React, { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import ExploreImages from '@/components/admin/ExploreImages';
import Sidebar from '@/components/Sidebar';

const Page = () => {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Redirect if not superuser
  useEffect(() => {
    if ((status === 'authenticated' && !session?.user?.isSuperUser) || (status === 'unauthenticated')) {
      router.push('/');
    }
  }, [status, session, router]);

  // Show loading screen while checking session
  if (status === 'loading') {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <p className="text-lg font-semibold">Loading admin access...</p>
      </div>
    );
  }

  // Optional fallback if user is not superuser while redirect is happening
  if (!session?.user?.isSuperUser) {
    return null;
  }

  return (
    <Sidebar>
      <div className="w-full">
        <div className="flex mx-4 my-4 items-end">
          <div className="ml-auto">
            <Link href="/pricing">
              <button className="bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:bg-gradient-to-br hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] transition delay-50 duration-200 hover:cursor-pointer text-white py-2 rounded-4xl px-5 flex gap-2">
                <span className="text-sm flex items-center gap-1">
                  <Sparkles width={17} />
                  {session?.user.credits}
                </span>
                <span className="text-sm opacity-40 flex items-center gap-2">|</span>
                <span className="text-sm flex items-center gap-2">Upgrade</span>
              </button>
            </Link>
          </div>
        </div>
        <div className="flex mb-20 md:mr-6 mr-2">
          <ExploreImages />
        </div>
      </div>
    </Sidebar>
  );
};

export default Page;