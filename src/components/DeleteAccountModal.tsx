'use client';
import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle, CheckCircle, X, Trash2, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
}

type DeleteStatus = 'idle' | 'confirming' | 'deleting' | 'success' | 'error';

export default function DeleteAccountModal({ 
  isOpen, 
  onClose, 
  userEmail 
}: DeleteAccountModalProps) {
  const [status, setStatus] = useState<DeleteStatus>('idle');
  const [confirmationText, setConfirmationText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const CONFIRMATION_TEXT = 'DELETE MY ACCOUNT';
  const isConfirmationValid = confirmationText === CONFIRMATION_TEXT;

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setStatus('idle');
      setConfirmationText('');
      setError(null);
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen && status !== 'deleting') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose, status]);

  const handleDeleteAccount = useCallback(async () => {
    if (!isConfirmationValid) return;

    setStatus('deleting');
    setError(null);

    try {
      const response = await fetch('/api/deleteAccount', { 
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to delete account (${response.status})`);
      }

      setStatus('success');
      
      // Auto-redirect after success
      setTimeout(() => {
        onClose();
        router.push('/login?message=account-deleted');
      }, 2500);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setStatus('error');
    }
  }, [isConfirmationValid, onClose, router]);

  const handleClose = useCallback(() => {
    if (status !== 'deleting') {
      onClose();
    }
  }, [status, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-description"
    >
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl max-w-lg w-full p-0 relative border border-gray-200 dark:border-gray-700">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0 w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h2 id="delete-modal-title" className="text-lg font-semibold text-gray-900 dark:text-white">
                  Delete Account
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  This action cannot be undone
                </p>
              </div>
            </div>
            
            <button
              onClick={handleClose}
              disabled={status === 'deleting'}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-5">
          {status === 'success' ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Account Deleted Successfully
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                You will be redirected to the login page shortly.
              </p>
            </div>
          ) : (
            <>
              <div id="delete-modal-description" className="mb-6">
                <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
                  Deleting your account will permanently remove all associated data, including:
                </p>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1 ml-4">
                  <li>• All account information and settings</li>
                  <li>• Generated content and thumbnails</li>
                  <li>• Unused credits and purchase history</li>
                  <li>• All associated data and preferences</li>
                </ul>
                {userEmail && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    Account: <span className="font-medium">{userEmail}</span>
                  </p>
                )}
              </div>

              <div className="mb-6">
                <label 
                  htmlFor="confirmation-input"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  To confirm deletion, type: <span className="font-mono text-red-600 dark:text-red-400">{CONFIRMATION_TEXT}</span>
                </label>
                <input
                  id="confirmation-input"
                  type="text"
                  value={confirmationText}
                  onChange={(e) => setConfirmationText(e.target.value)}
                  disabled={status === 'deleting'}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="Enter confirmation text"
                  autoComplete="off"
                />
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0" />
                    <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {status !== 'success' && (
          <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 rounded-b-xl border-t border-gray-200 dark:border-gray-700">
            <div className="flex space-x-3">
              <Button
                onClick={handleDeleteAccount}
                disabled={!isConfirmationValid || status === 'deleting'}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                size="sm"
              >
                {status === 'deleting' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting Account...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Account
                  </>
                )}
              </Button>
              
              <Button
                onClick={handleClose}
                variant="outline"
                disabled={status === 'deleting'}
                className="flex-1 border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                size="sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}