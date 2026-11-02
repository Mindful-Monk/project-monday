'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import studio from './StudioComposer.module.css';

interface Props { id: string; text: string; animate: boolean; ready?: boolean; played: Set<string>; }

export default function ResultTitle({ id, text, animate, ready = true, played }: Props) {
    const reduceMotion = useReducedMotion();
    const heading = useRef<HTMLHeadingElement>(null);
    const startedTyping = useRef<string | null>(null);
    const inView = useInView(heading, { amount: .5 });
    const characters = Array.from(text);
    const [reveal, setReveal] = useState({ text, count: animate && !reduceMotion && !played.has(id) ? 0 : characters.length, typing: false });
    useEffect(() => {
        const letters = Array.from(text);
        if (!animate || reduceMotion || played.has(id)) {
            if (animate && reduceMotion) played.add(id);
            setReveal({ text, count: letters.length, typing: false });
            return;
        }
        if (!ready || !inView) {
            const alreadyStarted = startedTyping.current === id;
            if (alreadyStarted) played.add(id);
            setReveal({ text, count: alreadyStarted ? letters.length : 0, typing: false });
            return;
        }
        startedTyping.current = id;
        const duration = Math.min(1900, Math.max(600, letters.length * 28));
        const started = performance.now();
        let frame = 0, lastCount = -1;
        setReveal({ text, count: 0, typing: true });
        const tick = (now: number) => {
            const count = Math.min(letters.length, Math.floor(((now - started) / duration) * letters.length));
            if (count !== lastCount) { lastCount = count; setReveal({ text, count, typing: count < letters.length }); }
            if (count === letters.length) played.add(id);
            if (count < letters.length) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [id, text, animate, ready, inView, played, reduceMotion]);
    const visible = !animate || reduceMotion || played.has(id) ? text : reveal.text === text ? characters.slice(0, reveal.count).join('') : '';
    return <h2 ref={heading} className={studio.resultTitle}>
        <span className={studio.titleMeasure} aria-hidden="true">{text}</span>
        <span className={studio.titleReveal} aria-hidden="true">{visible}{reveal.text === text && reveal.typing && <span className={studio.typingCaret} />}</span>
        <span className="sr-only">{text}</span>
    </h2>;
}
