'use client';
import Toast, { type ToastType } from '@/app/customElements/Toast';
import styles from '@/app/customElements/Toast.module.css';
import { AnimatePresence } from 'framer-motion';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

interface ToastEntry { id: number; message: string; type: ToastType; duration: number; }
interface ToastContextType {
  showSuccess: (message: string, duration?: number) => void;
  showError: (message: string, duration?: number) => void;
  showWarning: (message: string, duration?: number) => void;
  showInfo: (message: string, duration?: number) => void;
}
const ToastContext = createContext<ToastContextType | undefined>(undefined);
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const nextId = useRef(0);
  const addToast = useCallback((message: string, type: ToastType, duration = 5000) => {
    const id = ++nextId.current;
    setToasts(previous => [...previous, { id, message, type, duration }].slice(-3));
  }, []);
  const removeToast = useCallback((id: number) => setToasts(previous => previous.filter(toast => toast.id !== id)), []);
  const value = useMemo(() => ({
    showSuccess: (message: string, duration?: number) => addToast(message, 'success', duration),
    showError: (message: string, duration?: number) => addToast(message, 'error', duration),
    showWarning: (message: string, duration?: number) => addToast(message, 'warning', duration),
    showInfo: (message: string, duration?: number) => addToast(message, 'info', duration),
  }), [addToast]);
  return <ToastContext.Provider value={value}>
    {children}
    <ol className={styles.viewport} aria-label="Notifications">
      <AnimatePresence initial={false}>
        {toasts.map(toast => <Toast key={toast.id} message={toast.message} type={toast.type} duration={toast.duration} isVisible onClose={() => removeToast(toast.id)} />)}
      </AnimatePresence>
    </ol>
  </ToastContext.Provider>;
}
