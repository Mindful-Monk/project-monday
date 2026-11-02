'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X, CircleCheck, CircleAlert, Info, TriangleAlert } from 'lucide-react';
import styles from './Toast.module.css';

export type ToastType = 'success' | 'error' | 'warning' | 'info';
interface Props {
  message: string;
  type?: ToastType;
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
}
interface TimerControl { pause: (reason: string) => void; resume: (reason: string) => void; close: () => void; }

export default function Toast({ message, type = 'info', isVisible, onClose, duration = 5000 }: Props) {
  const reduceMotion = useReducedMotion();
  const closeCallback = useRef(onClose);
  closeCallback.current = onClose;
  const timer = useRef<TimerControl | null>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!isVisible) return;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let remaining = duration, started = 0, closed = false;
    const pauses = new Set<string>();
    const stop = () => { if (timeout !== undefined) { clearTimeout(timeout); timeout = undefined; } };
    const close = () => { if (closed) return; closed = true; stop(); closeCallback.current(); };
    const start = () => { if (duration > 0 && !closed) { started = Date.now(); timeout = setTimeout(close, Math.max(0, remaining)); } };
    timer.current = {
      close,
      pause(reason) {
        if (pauses.has(reason) || closed) return;
        if (!pauses.size) { if (timeout !== undefined) remaining = Math.max(0, remaining - (Date.now() - started)); stop(); setPaused(true); }
        pauses.add(reason);
      },
      resume(reason) {
        if (!pauses.delete(reason) || pauses.size || closed) return;
        setPaused(false); start();
      },
    };
    start();
    return () => { closed = true; stop(); timer.current = null; };
  }, [duration, isVisible]);
  if (!isVisible) return null;
  const Icon = type === 'success' ? CircleCheck : type === 'error' ? CircleAlert : type === 'warning' ? TriangleAlert : Info;
  const urgent = type === 'error' || type === 'warning';
  return <motion.li layout="position" role={urgent ? 'alert' : 'status'} aria-atomic="true" className={styles.toast} data-type={type} data-paused={paused || undefined}
    initial={{ opacity: 0, x: reduceMotion ? 0 : 20, y: reduceMotion ? 0 : 6 }} animate={{ opacity: 1, x: 0, y: 0 }} exit={{ opacity: 0, x: reduceMotion ? 0 : 16 }} transition={{ duration: reduceMotion ? 0 : .24, ease: [.2, .8, .2, 1] }}
    onMouseEnter={() => timer.current?.pause('hover')} onMouseLeave={() => timer.current?.resume('hover')}
    onFocusCapture={() => timer.current?.pause('focus')} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) timer.current?.resume('focus'); }}>
    <span className={styles.icon}><Icon aria-hidden="true" /></span>
    <p className={styles.message}>{message}</p>
    <button type="button" className={styles.close} aria-label="Dismiss notification" onClick={() => timer.current ? timer.current.close() : closeCallback.current()}><X aria-hidden="true" /></button>
    {duration > 0 && <span className={styles.progress} style={{ animationDuration: `${duration}ms` }} aria-hidden="true" />}
  </motion.li>;
}
