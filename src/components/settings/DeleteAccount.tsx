'use client';

import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import DeleteAccountModal from '../DeleteAccountModal';

const DeleteAccount = () => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const { data: session } = useSession();

  return (
    <div className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-red-300">Delete account</h3>
        <p id="delete-account-description" className="mt-1.5 max-w-lg text-sm leading-relaxed text-zinc-400">
          Permanently delete your account, saved projects, upload library, and unused credits. This cannot be undone.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-zinc-400">Account deletion does not cancel an active subscription. Manage it in the billing portal first.</p>
      </div>
      <button
        type="button"
        className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-red-400/25 px-4 text-sm font-medium text-red-300 transition-colors hover:border-red-400/50 hover:text-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-400"
        aria-label="Delete Account"
        aria-describedby="delete-account-description"
        onClick={() => setIsDeleteModalOpen(true)}
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        Delete account
      </button>

      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        userEmail={session?.user.email || undefined}
      />
    </div>
  );
};

export default DeleteAccount;
