'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'framer-motion';
import styles from './ImageInspiration.module.css';

const examples = ['cinematic', 'product', 'automotive', 'portrait', 'architecture', 'illustration', 'anime', 'abstract'] as const;

const panelOffsets = [-2, -1, 0, 1, 2];
const FRAME_DURATION = 1600;

export default function ImageInspiration() {
    const headingId = useId();
    const root = useRef<HTMLElement>(null);
    const reducedMotion = useReducedMotion();
    const [active, setActive] = useState(0);
    const [visible, setVisible] = useState(false);
    const [inView, setInView] = useState(false);
    const [loaded, setLoaded] = useState<Set<string>>(() => new Set());
    const playing = reducedMotion === false && visible && inView && loaded.size === examples.length;

    useEffect(() => {
        const update = () => setVisible(document.visibilityState === 'visible');
        update();
        document.addEventListener('visibilitychange', update);
        return () => document.removeEventListener('visibilitychange', update);
    }, []);

    useEffect(() => {
        if (!root.current) return;
        const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: .15 });
        observer.observe(root.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!playing) return;
        const timer = window.setInterval(() => setActive(previous => (previous + 1) % examples.length), FRAME_DURATION);
        return () => window.clearInterval(timer);
    }, [playing]);

    const markLoaded = (id: string) => setLoaded(previous => previous.has(id) ? previous : new Set(previous).add(id));

    return <section ref={root} className={styles.showcase} aria-labelledby={headingId} data-playing={playing}>
        <div className={styles.stage} aria-hidden="true">
            <div className={styles.fan}>
                {panelOffsets.map((offset, panel) => <div key={offset} className={styles.panel} data-slot={panel}>
                    {examples.map((id, index) => <Image key={id} className={styles.image}
                        data-active={index === (active + offset + examples.length) % examples.length}
                        src={`/image-inspiration/${id}.webp`} alt="" fill sizes="320px" loading="eager"
                        onLoad={() => markLoaded(id)} onError={() => markLoaded(id)} />)}
                    <span className={styles.sheen} />
                </div>)}
            </div>
        </div>
        <div className={styles.copy}>
            <h1 id={headingId} className={styles.title}>Imagine <span>what’s next.</span></h1>
        </div>
    </section>;
}
