'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import * as Dialog from '@radix-ui/react-dialog';
import { Loader2, X } from 'lucide-react';
import { useTrackedJobs } from '@/context/JobProvider';
import { useProjectNavigation } from '@/context/ProjectNavigationContext';
import styles from './ImageGenerationAnnouncement.module.css';

const endpoint = '/api/announcements/image-generation';
const workspaces = ['/thumbnail', '/image', '/library', '/uploads', '/styles', '/keywords', '/title'];
const shownThisSession = new Set<string>();
const artwork = ['portrait', 'cinematic', 'illustration'];

export default function ImageGenerationAnnouncement({ navigationOpen = false }: { navigationOpen?: boolean }) {
    const { data: session, status } = useSession();
    const accountId = session?.user?.id;
    const pathname = usePathname();
    const jobs = useTrackedJobs();
    const { navigate } = useProjectNavigation();
    const busy = jobs.some(job => job.status === 'polling');
    const [openFor, setOpenFor] = useState<string | null>(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const previousFocus = useRef<HTMLElement | null>(null);
    const open = openFor === accountId && Boolean(accountId);

    useEffect(() => {
        setOpenFor(null);
        if (status !== 'authenticated' || !accountId || busy || navigationOpen || !workspaces.includes(pathname)) return;
        // A deep link into an existing project should never open a launch announcement.
        if (new URLSearchParams(window.location.search).has('project') || shownThisSession.has(accountId)) return;
        const controller = new AbortController();
        let interacted = false;
        const noteInteraction = () => { interacted = true; };
        document.addEventListener('pointerdown', noteInteraction, true);
        document.addEventListener('keydown', noteInteraction, true);
        const timer = window.setTimeout(async () => {
            try {
                const response = await fetch(endpoint, { signal: controller.signal, credentials: 'same-origin', cache: 'no-store' });
                if (!response.ok) return;
                const announcement = await response.json();
                if (controller.signal.aborted || announcement.seen !== false || announcement.busy !== false || interacted || document.hidden) return;
                if (document.querySelector('[role="dialog"][data-state="open"], [aria-modal="true"]')) return;
                if (document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')) return;
                previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
                setOpenFor(accountId);
            } catch { /* Announcements must never block the workspace. */ }
        }, 700);
        return () => {
            controller.abort(); window.clearTimeout(timer);
            document.removeEventListener('pointerdown', noteInteraction, true);
            document.removeEventListener('keydown', noteInteraction, true);
        };
    }, [status, accountId, pathname, busy, navigationOpen]);

    const markSeen = () => {
        if (!accountId) return;
        shownThisSession.add(accountId);
        // Keep the acknowledgement alive if the user immediately follows the CTA.
        void fetch(endpoint, { method: 'POST', credentials: 'same-origin', keepalive: true }).catch(() => {});
    };

    const tryIt = async () => {
        if (pending) return;
        setPending(true); setError('');
        try { await navigate('/image'); setOpenFor(null); }
        catch { setError('Your draft could not be saved. Please try again.'); }
        finally { setPending(false); }
    };

    return <Dialog.Root open={open} onOpenChange={value => { if (!value && !pending) setOpenFor(null); }}>
        <Dialog.Portal>
            <Dialog.Overlay className={styles.overlay} />
            <Dialog.Content className={styles.card} onOpenAutoFocus={markSeen}
                onEscapeKeyDown={event => { if (pending) event.preventDefault(); }}
                onPointerDownOutside={event => { if (pending) event.preventDefault(); }}
                onCloseAutoFocus={event => {
                    event.preventDefault();
                    if (previousFocus.current?.isConnected) previousFocus.current.focus();
                }}>
                <Dialog.Close className={styles.close} aria-label="Close announcement" disabled={pending}><X size={20} aria-hidden="true" /></Dialog.Close>
                <div className={styles.artwork} aria-hidden="true">
                    <div className={styles.glow} />
                    <div className={styles.gallery}>
                        {artwork.map((name, index) => <div key={name} className={styles.imageCard} data-position={index}>
                            <Image src={`/image-inspiration/${name}.webp`} alt="" fill sizes="(max-width: 480px) 140px, 200px" className={styles.image} />
                        </div>)}
                    </div>
                </div>
                <div className={styles.copy}>
                    <span className={styles.eyebrow}>More ways to create</span>
                    <Dialog.Title className={styles.title}>Introducing<br />Image Generation</Dialog.Title>
                    <Dialog.Description className={styles.description}>
                        Bring your ideas to life. Create portraits, product shots, illustrations, and more with your choice of AI models—all with your existing credits.
                    </Dialog.Description>
                    {error && <p role="alert" className={styles.error}>{error}</p>}
                    <button type="button" className={styles.tryButton} onClick={() => void tryIt()} disabled={pending} aria-busy={pending}>
                        {pending && <Loader2 size={17} className={styles.spinner} aria-hidden="true" />}Try it
                    </button>
                </div>
            </Dialog.Content>
        </Dialog.Portal>
    </Dialog.Root>;
}
