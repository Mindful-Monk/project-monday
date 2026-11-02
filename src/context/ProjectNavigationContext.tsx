'use client';
import { createContext, useContext, useRef, useState, type MutableRefObject } from 'react';
import { useRouter } from 'next/navigation';

type Save = (() => Promise<void>) | null;
const Context = createContext<{ save: MutableRefObject<Save>; navigate: (url: string, options?: { scroll?: boolean }) => Promise<void>; navigating: boolean } | null>(null);
export function ProjectNavigationProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const save = useRef<Save>(null);
    const lock = useRef(false);
    const [navigating, setNavigating] = useState(false);
    async function navigate(url: string, options?: { scroll?: boolean }) {
        if (lock.current) return;
        lock.current = true; setNavigating(true);
        try {
            await save.current?.();
            const target = typeof window !== 'undefined' ? new URL(url, window.location.href) : null;
            if (target && window.location.pathname === '/thumbnail' && target.pathname === '/thumbnail' && target.origin === window.location.origin) {
                // Query-only project switches are handled by the mounted workspace loader.
                window.history.pushState(null, '', `${target.pathname}${target.search}${target.hash}`);
            } else router.push(url, { scroll: options?.scroll ?? false });
        }
        finally { lock.current = false; setNavigating(false); }
    }
    return <Context.Provider value={{ save, navigate, navigating }}>{children}</Context.Provider>;
}
export function useProjectNavigation() {
    const value = useContext(Context);
    if (!value) throw new Error('Project navigation requires its provider.');
    return value;
}
