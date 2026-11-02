'use client';

import React from 'react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { User } from 'lucide-react';

const UserProfile = () => {
    const { data: session } = useSession();
    const user = session?.user;

    return (
        <div>
            <div className="flex items-center gap-4 p-5 sm:p-6">
                <div className="shrink-0">
                    <div className="h-14 w-14 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] sm:h-16 sm:w-16">
                        {user?.image ? (
                            <Image
                                className="h-full w-full object-cover"
                                src={user.image}
                                width={64}
                                height={64}
                                alt=""
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center">
                                <User className="h-6 w-6 text-zinc-500" aria-hidden="true" />
                            </div>
                        )}
                    </div>
                </div>

                <div className="min-w-0 flex-1">
                    <p className="break-words text-lg font-semibold tracking-tight text-white">{user?.name || 'Your account'}</p>
                    <p className="mt-1 text-sm text-zinc-400">Personal account</p>
                </div>
            </div>
            <dl className="grid gap-5 border-t border-white/[0.06] px-5 py-5 sm:grid-cols-2 sm:px-6">
                <div className="min-w-0">
                    <dt className="text-xs font-medium text-zinc-400">Full name</dt>
                    <dd className="mt-2 break-words text-sm text-zinc-100">{user?.name || 'Not provided'}</dd>
                </div>
                <div className="min-w-0">
                    <dt className="text-xs font-medium text-zinc-400">Email address</dt>
                    <dd className="mt-2 break-all text-sm text-zinc-100">{user?.email || 'Not provided'}</dd>
                </div>
            </dl>
        </div>
    );
};

export default UserProfile;
