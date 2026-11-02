'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import studio from './StudioComposer.module.css';

/** Animate the card's measured height while rendering only the active input mode. */
export default function ModeTransition({ mode, children }: { mode: string; children: ReactNode }) {
    const viewport = useRef<HTMLDivElement>(null);
    const content = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        const outer = viewport.current, inner = content.current;
        if (!outer || !inner || typeof ResizeObserver === 'undefined') return;
        const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
        let targetHeight = 0;
        let animation: Animation | undefined;
        const measure = () => {
            const next = inner.getBoundingClientRect().height;
            if (Math.abs(next - targetHeight) < 1) return;
            const from = outer.getBoundingClientRect().height;
            animation?.cancel();
            outer.style.height = `${next}px`;
            if (targetHeight && !motionPreference.matches && outer.animate) {
                animation = outer.animate([{ height: `${from}px` }, { height: `${next}px` }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
            }
            targetHeight = next;
        };
        const stopMotion = () => { animation?.cancel(); };
        const observer = new ResizeObserver(measure);
        observer.observe(inner);
        motionPreference.addEventListener('change', stopMotion);
        measure();
        return () => { observer.disconnect(); animation?.cancel(); motionPreference.removeEventListener('change', stopMotion); outer.style.height = ''; };
    }, []);
    return <div ref={viewport} className={studio.modeViewport}>
        <div ref={content}><div key={mode} className={studio.modeContent}>{children}</div></div>
    </div>;
}
