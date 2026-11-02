'use client';
import { useCallback, useRef, useState } from 'react';
import { EMPTY_EDIT_DOCUMENT, type EditDocument, type EditElement } from '@/lib/editDocument';

/** Vector snapshots share unchanged elements; no bitmap undo buffers are retained. */
export function useEditDocument(initial?: EditDocument) {
    const [document, setDocument] = useState<EditDocument>(initial || EMPTY_EDIT_DOCUMENT);
    const current = useRef(document);
    const past = useRef<EditElement[][]>([]), future = useRef<EditElement[][]>([]);
    const change = useCallback((next: EditDocument) => {
        if (JSON.stringify(next) === JSON.stringify(current.current)) return;
        if (JSON.stringify(next.elements) !== JSON.stringify(current.current.elements)) {
            past.current = [...past.current.slice(-19), current.current.elements]; future.current = [];
        }
        current.current = next; setDocument(next);
    }, []);
    const undo = useCallback(() => {
        const previous = past.current.at(-1); if (!previous) return;
        past.current = past.current.slice(0, -1); future.current = [...future.current, current.current.elements];
        current.current = { ...current.current, elements: previous }; setDocument(current.current);
    }, []);
    const redo = useCallback(() => {
        const next = future.current.at(-1); if (!next) return;
        future.current = future.current.slice(0, -1); past.current = [...past.current, current.current.elements];
        current.current = { ...current.current, elements: next }; setDocument(current.current);
    }, []);
    const reset = useCallback(() => {
        past.current = []; future.current = []; current.current = EMPTY_EDIT_DOCUMENT; setDocument(EMPTY_EDIT_DOCUMENT);
    }, []);
    return { document, change, undo, redo, reset, canUndo: past.current.length > 0, canRedo: future.current.length > 0 };
}
