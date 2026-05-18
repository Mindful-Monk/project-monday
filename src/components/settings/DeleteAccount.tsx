'use client';

import React, { useState } from 'react';
import { Trash2, ArrowUpRight } from 'lucide-react';
import DeleteAccountModal from '../DeleteAccountModal';

const DeleteAccount = () => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  return (
    <div className="p-4 sm:p-5">
      <button
        className="w-full flex items-center gap-4 group text-left cursor-pointer transition-all duration-200"
        aria-label="Delete Account"
        onClick={() => setIsDeleteModalOpen(true)}
      >
        {/* Icon */}
        <div className="p-2.5 bg-red-500/10 border border-red-500/15 rounded-xl flex-shrink-0 group-hover:bg-red-500/20 transition-colors duration-200">
          <Trash2 className="w-5 h-5 text-red-400" />
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white mb-0.5">Delete Account</p>
          <p className="text-xs text-white/35">Permanently remove all your data from NeamX</p>
        </div>

        {/* Arrow */}
        <div className="flex-shrink-0 text-red-400/40 group-hover:text-red-400 transition-colors duration-200">
          <ArrowUpRight className="w-4 h-4" />
        </div>
      </button>

      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
};

export default DeleteAccount;