'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState, type MutableRefObject, type PointerEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Popover from '@radix-ui/react-popover';
import { ArrowUpRight, Check, Circle, Crop, Eraser, Expand, GripVertical, ImageMinus, Lock, MessageSquare, MousePointer2, PencilLine, Redo2, Shapes, Square, Trash2, Type, Undo2, X } from 'lucide-react';
import type { useEditDocument } from '@/hooks/useEditDocument';
import { useImageDrop } from '@/hooks/useImageDrop';
import {
    appendEditPoint, DEFAULT_EDIT_BRUSH_SIZE, EDIT_COMMENT_COLOR, EDIT_ERASE_COLOR,
    editPoint, editStrokeOpacity, editStrokePath, hitEditElement, MAX_EDIT_BRUSH_SIZE,
    MAX_EDIT_ELEMENTS, MIN_EDIT_BRUSH_SIZE, moveEditElement,
    type EditAction, type EditDocument, type EditElement, type EditPoint,
} from '@/lib/editDocument';
import styles from './ImageEditor.module.css';
import EditReferencePicker from './EditReferencePicker';
import { UpgradePopup } from '@/components/UpgradePopup';

type Tool = 'select' | 'draw' | 'text' | 'shape' | 'eraser' | 'comment' | 'erase' | null;
type Shape = 'rectangle' | 'ellipse' | 'arrow';
interface Entry { id?: string; point: EditPoint; kind: 'text' | 'comment'; text: string; }
interface Props {
    images: string[]; onAdd: (files: File[]) => void; onRemove: (index: number) => void;
    onSelectSaved?: (urls: string[]) => void;
    editor: ReturnType<typeof useEditDocument>; busy: boolean; canSend?: boolean;
    onSend?: (document: EditDocument, action?: EditAction) => void;
    commitRef?: MutableRefObject<(() => EditDocument | null) | null>;
    onPendingChange?: (pending: boolean) => void;
    aspectRatio: string; onAspectRatioChange: (value: string) => void; userPlan?: string;
    originalAspectRatio?: string; canRemoveSource?: boolean;
}
const palette = [{ value: '#ef4444', label: 'Red' }, { value: '#facc15', label: 'Yellow' }, { value: '#4ade80', label: 'Green' }, { value: '#60a5fa', label: 'Blue' }, { value: '#ffffff', label: 'White' }, { value: '#111111', label: 'Black' }];
const formats = [{ value: '1:1', label: 'Square' }, { value: '3:4', label: 'Portrait' }, { value: '9:16', label: 'Story' }, { value: '4:3', label: 'Landscape' }, { value: '16:9', label: 'Widescreen' }];
const inlineToolButton = 'inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs leading-[1.4] text-white/60 hover:bg-white/[0.05] hover:text-white aria-pressed:bg-pink-400/10 aria-pressed:text-pink-300 data-[active=true]:bg-pink-400/10 data-[active=true]:text-pink-300 data-[state=open]:bg-white/[0.05] disabled:cursor-default disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400';
const inlineContextToolbar = 'flex min-w-0 flex-wrap items-center gap-1 text-white/65 [&>button]:inline-flex [&>button]:min-h-8 [&>button]:items-center [&>button]:justify-center [&>button]:gap-1 [&>button]:rounded-md [&>button]:p-1.5 [&>button:hover]:bg-white/[0.06] [&>button[aria-pressed=true]]:bg-white/10 [&>button:disabled]:opacity-30 [&>button:focus-visible]:outline-pink-400 [&_svg]:size-4 [&>span]:text-[11px]';
function Mark({ element, width, height, number, selected }: { element: EditElement; width: number; height: number; number: number; selected: boolean }) {
    const unit = Math.max(width, height), xy = (point: EditPoint) => [point[0] * width, point[1] * height];
    const props = { stroke: element.color, strokeWidth: element.size * unit, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
    let content;
    if ('points' in element) {
        const [first] = element.points.map(xy);
        content = element.points.length === 1 ? <circle cx={first[0]} cy={first[1]} r={element.size * unit / 2} fill={element.color} opacity={editStrokeOpacity(element.kind)} /> : <path {...props} d={editStrokePath(element.points, width, height)} opacity={editStrokeOpacity(element.kind)} />;
    } else if ('start' in element) {
        const [x, y] = xy(element.start), [endX, endY] = xy(element.end);
        if (element.kind === 'rectangle') content = <rect {...props} x={Math.min(x, endX)} y={Math.min(y, endY)} width={Math.abs(x - endX)} height={Math.abs(y - endY)} />;
        if (element.kind === 'ellipse') content = <ellipse {...props} cx={(x + endX) / 2} cy={(y + endY) / 2} rx={Math.abs(x - endX) / 2} ry={Math.abs(y - endY) / 2} />;
        if (element.kind === 'arrow') {
            const angle = Math.atan2(endY - y, endX - x), head = unit * .025;
            content = <path {...props} d={`M${x} ${y}L${endX} ${endY}M${endX - head * Math.cos(angle - .5)} ${endY - head * Math.sin(angle - .5)}L${endX} ${endY}L${endX - head * Math.cos(angle + .5)} ${endY - head * Math.sin(angle + .5)}`} />;
        }
    } else {
        const [x, y] = xy(element.point);
        content = element.kind === 'comment' ? <><circle cx={x} cy={y} r={unit * .018} fill={EDIT_COMMENT_COLOR} /><text x={x} y={y} dominantBaseline="central" textAnchor="middle" fontSize={unit * .022} fontWeight="600" fill="#fff">{number}</text></> : <text x={x} y={y} dominantBaseline="hanging" fontSize={unit * element.size} fontWeight="600" fill={element.color}>{element.text}</text>;
    }
    return <g data-element={element.id} className={selected ? styles.selectedMark : undefined}>{content}</g>;
}

export default function EditImageTools({ images, onAdd, onRemove, onSelectSaved, editor, busy, canSend = false, onSend, commitRef, onPendingChange, aspectRatio, onAspectRatioChange, userPlan, originalAspectRatio = '16:9', canRemoveSource = true }: Props) {
    const id = useId(), surface = useRef<SVGSVGElement>(null), inline = useRef<HTMLDivElement>(null);
    const [focused, setFocused] = useState(false), [tool, setTool] = useState<Tool>(null), [shape, setShape] = useState<Shape>('rectangle');
    const [color, setColor] = useState('#ef4444'), [colorsOpen, setColorsOpen] = useState(false), [shapesOpen, setShapesOpen] = useState(false), [resizeOpen, setResizeOpen] = useState(false);
    const [dimensions, setDimensions] = useState({ width: 1280, height: 720 }), [imageReady, setImageReady] = useState(false);
    const [selected, setSelected] = useState<string | null>(null), [error, setError] = useState('');
    const [entry, setEntry] = useState<Entry | null>(null), [preview, setPreview] = useState<EditElement | null>(null), [cursor, setCursor] = useState<EditPoint | null>(null);
    const [painting, setPainting] = useState(false);
    const [showUpgrade, setShowUpgrade] = useState(false);
    const gesture = useRef<{ element: EditElement; original: EditElement; origin: EditPoint; moving: boolean; pointer: number } | null>(null);
    const activePointer = useRef<number | null>(null), cursorPoint = useRef<EditPoint | null>(null), frame = useRef<number | null>(null), erased = useRef(new Set<string>());
    const returnFocus = useRef<HTMLElement | null>(null), skipFocusRestore = useRef(false);
    const markupOpen = tool !== null && tool !== 'comment' && tool !== 'erase';
    const brushActive = tool === 'draw' || tool === 'erase' || tool === 'eraser';
    const brushSize = editor.document.brushSize || DEFAULT_EDIT_BRUSH_SIZE;
    const ratio = dimensions.width / dimensions.height;
    const unlocked = Boolean(userPlan && !['Free', 'Basic'].includes(userPlan));
    const drop = useImageDrop({ onFiles: onAdd, disabled: busy || images.length >= 7, mode: 'edit-focused', enabled: focused });
    useEffect(() => () => { if (frame.current !== null) cancelAnimationFrame(frame.current); }, []);
    const cancelGesture = () => {
        if (frame.current !== null) cancelAnimationFrame(frame.current);
        frame.current = null; gesture.current = null; activePointer.current = null; erased.current.clear(); cursorPoint.current = null;
        setPreview(null); setCursor(null); setPainting(false);
    };
    useEffect(() => { if (busy && commitEntry()) { setFocused(false); cancelGesture(); } }, [busy]);
    const schedule = () => {
        if (frame.current !== null) return;
        frame.current = requestAnimationFrame(() => { frame.current = null; setPreview(gesture.current?.element || null); setCursor(cursorPoint.current); });
    };
    const point = (target: SVGSVGElement, event: { clientX: number; clientY: number }) => {
        const bounds = target.getBoundingClientRect();
        return editPoint((event.clientX - bounds.left) / Math.max(1, bounds.width), (event.clientY - bounds.top) / Math.max(1, bounds.height));
    };
    const commitEntry = (): EditDocument | null => {
        if (!entry || !entry.text.trim()) { setEntry(null); return editor.document; }
        if (!entry.id && editor.document.elements.length >= MAX_EDIT_ELEMENTS) { setError('Remove a mark before adding another.'); return null; }
        const element: EditElement = { id: entry.id || crypto.randomUUID(), kind: entry.kind, point: entry.point, text: entry.text.trim(), color: entry.kind === 'comment' ? EDIT_COMMENT_COLOR : color, size: .045 };
        const document = { ...editor.document, elements: entry.id ? editor.document.elements.map(item => item.id === entry.id ? element : item) : [...editor.document.elements, element] };
        editor.change(document); setEntry(null); return document;
    };
    useLayoutEffect(() => {
        if (commitRef) commitRef.current = commitEntry;
        return () => { if (commitRef) commitRef.current = null; };
    }, [commitRef, entry, editor.document, color]);
    useEffect(() => { onPendingChange?.(Boolean(entry?.text.trim())); }, [entry?.text, onPendingChange]);
    useEffect(() => () => { onPendingChange?.(false); }, [onPendingChange]);
    const closeEditor = () => {
        if (!commitEntry()) return;
        cancelGesture(); setFocused(false); setTool(null); setColorsOpen(false); setShapesOpen(false); setResizeOpen(false);
    };
    const choose = (next: Tool) => {
        if (busy || !commitEntry()) return;
        cancelGesture(); setTool(next); setResizeOpen(false); setColorsOpen(false); setShapesOpen(false); setError('');
    };
    const expandEditor = (trigger?: HTMLElement) => {
        if (busy || !commitEntry()) return;
        returnFocus.current = trigger || null; skipFocusRestore.current = false;
        cancelGesture(); setFocused(true); setResizeOpen(false); setColorsOpen(false); setShapesOpen(false);
    };
    const requestSend = () => {
        if (busy || !onSend || (!canSend && !entry?.text.trim())) return;
        const document = commitEntry(); if (!document) return;
        // Close the modal before credit/subscription dialogs or job status are displayed.
        skipFocusRestore.current = true; cancelGesture(); setFocused(false); onSend(document);
    };
    const removeBackground = () => {
        if (busy || !onSend || !commitEntry()) return;
        skipFocusRestore.current = true; cancelGesture(); setFocused(false);
        onSend({ elements: [], removeBackground: true }, 'remove-background');
    };
    const eraseAt = (at: EditPoint) => {
        for (const element of editor.document.elements) if (!erased.current.has(element.id) && hitEditElement(element, at, dimensions.width, dimensions.height, brushSize)) erased.current.add(element.id);
    };
    const start = (event: PointerEvent<SVGSVGElement>) => {
        if (busy || !imageReady || !tool || event.button !== 0 || event.isPrimary === false || activePointer.current !== null) return;
        event.preventDefault(); setError('');
        if (entry) { commitEntry(); return; }
        const at = point(event.currentTarget, event), hit = (event.target as Element).closest?.('[data-element]')?.getAttribute('data-element');
        cursorPoint.current = event.pointerType === 'touch' ? null : at; setCursor(cursorPoint.current);
        if (tool === 'eraser') { activePointer.current = event.pointerId; setPainting(true); erased.current = new Set(); eraseAt(at); schedule(); event.currentTarget.setPointerCapture(event.pointerId); return; }
        if (tool === 'select') {
            setSelected(hit || null);
            const element = editor.document.elements.find(item => item.id === hit);
            if (element) { activePointer.current = event.pointerId; setPainting(true); gesture.current = { element, original: element, origin: at, moving: true, pointer: event.pointerId }; event.currentTarget.setPointerCapture(event.pointerId); }
            return;
        }
        if (editor.document.elements.length >= MAX_EDIT_ELEMENTS) { setError('Remove a mark before adding more. You can keep up to 24 marks per edit.'); return; }
        if (tool === 'text' || tool === 'comment') { setEntry({ point: at, kind: tool, text: '' }); return; }
        const base = { id: crypto.randomUUID(), color: tool === 'erase' ? EDIT_ERASE_COLOR : color, size: tool === 'shape' ? .004 : brushSize };
        const element: EditElement = tool === 'shape' ? { ...base, kind: shape, start: at, end: at } : { ...base, kind: tool === 'erase' ? 'erase' : 'draw', points: [at] };
        activePointer.current = event.pointerId; setPainting(true); gesture.current = { element, original: element, origin: at, moving: false, pointer: event.pointerId }; setPreview(element); event.currentTarget.setPointerCapture(event.pointerId);
    };
    const sample = (at: EditPoint, final = false) => {
        const active = gesture.current;
        if (tool === 'eraser') { eraseAt(at); return; }
        if (!active) return;
        if (active.moving) active.element = moveEditElement(active.original, at[0] - active.origin[0], at[1] - active.origin[1]);
        else if ('points' in active.element) {
            let points = appendEditPoint(active.element.points, at);
            if (final && points.at(-1)?.some((value, index) => value !== at[index])) points = points.length === 1 ? [...points, at] : [...points.slice(0, -1), at];
            active.element = { ...active.element, points };
        } else if ('start' in active.element) active.element = { ...active.element, end: at };
    };
    const move = (event: PointerEvent<SVGSVGElement>) => {
        if (busy || event.isPrimary === false || activePointer.current !== null && activePointer.current !== event.pointerId) return;
        cursorPoint.current = event.pointerType === 'touch' ? null : point(event.currentTarget, event);
        if (activePointer.current === event.pointerId) {
            const samples = event.nativeEvent?.getCoalescedEvents?.() || [];
            for (const item of samples) sample(point(event.currentTarget, item));
            sample(point(event.currentTarget, event));
        }
        schedule();
    };
    const finish = (event: PointerEvent<SVGSVGElement>, cancel = false) => {
        if (activePointer.current !== event.pointerId) return;
        if (!cancel) sample(point(event.currentTarget, event), true);
        if (tool === 'eraser' && erased.current.size && !cancel) editor.change({ ...editor.document, elements: editor.document.elements.filter(item => !erased.current.has(item.id)) });
        const active = gesture.current;
        if (active && !cancel) {
            editor.change({ ...editor.document, elements: active.moving ? editor.document.elements.map(item => item.id === active.element.id ? active.element : item) : [...editor.document.elements, active.element] });
            setSelected(active.element.id);
        }
        if (frame.current !== null) cancelAnimationFrame(frame.current);
        frame.current = null; gesture.current = null; activePointer.current = null; erased.current.clear(); setPreview(null); setPainting(false);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    };
    const updateBrush = (size: number) => editor.change({ ...editor.document, brushSize: Math.min(MAX_EDIT_BRUSH_SIZE, Math.max(MIN_EDIT_BRUSH_SIZE, size)) });
    const keyboard = (event: React.KeyboardEvent) => {
        if (busy || event.defaultPrevented || (event.target as HTMLElement).closest?.('input,textarea,[contenteditable="true"],[data-edit-reference-picker]')) return;
        if (event.key === 'Escape' && !focused) { event.preventDefault(); setEntry(null); cancelGesture(); setTool(null); return; }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); cancelGesture(); if (event.shiftKey) editor.redo(); else editor.undo(); }
        if (brushActive && !painting && (event.key === '[' || event.key === ']')) { event.preventDefault(); updateBrush(brushSize + (event.key === ']' ? .005 : -.005)); }
        if ((event.key === 'Delete' || event.key === 'Backspace') && selected && tool === 'select') { event.preventDefault(); editor.change({ ...editor.document, elements: editor.document.elements.filter(item => item.id !== selected) }); setSelected(null); }
    };
    const marks = preview ? [...editor.document.elements.filter(item => item.id !== preview.id), preview] : editor.document.elements;
    const display = tool === 'eraser' ? marks.filter(item => !erased.current.has(item.id)) : marks;
    const comments = display.filter((item): item is Extract<EditElement, { kind: 'text' | 'comment' }> => item.kind === 'comment');
    const currentDiameter = gesture.current && 'points' in gesture.current.element ? gesture.current.element.size : brushSize;
    const renderImage = (large: boolean) => <div className={large ? styles.focusStage : 'flex min-w-0 items-center justify-center bg-[#0d0d10]'}>
        <div className={`${styles.canvas} ${large ? styles.focusCanvas : ''}`} style={{ '--image-ratio': ratio, aspectRatio: ratio, width: large ? `min(calc(100vw - 112px), calc((100dvh - 132px) * ${ratio}))` : `min(100%, ${520 * ratio}px)` } as React.CSSProperties}>
            <img src={images[0]} alt={large || !focused ? 'Uploaded source image' : 'Source image preview'} draggable={false} onLoad={event => { const image = event.currentTarget; if (image.naturalWidth && image.naturalHeight) { setDimensions({ width: image.naturalWidth, height: image.naturalHeight }); setImageReady(true); } }} onError={() => { setImageReady(false); setError('This image preview could not load. Please upload it again.'); }} />
            {(large || !focused) && <>
                <svg ref={surface} viewBox={`0 0 ${dimensions.width} ${dimensions.height}`} className={styles.overlay} data-active={Boolean(tool) || undefined} data-tool={tool || undefined} data-brush={brushActive || undefined} tabIndex={0} role="img" aria-label="Image markup canvas. Drag to paint, or use Comment to mark a location." onPointerDown={start} onPointerMove={move} onPointerUp={event => finish(event)} onPointerCancel={event => finish(event, true)} onPointerLeave={() => { cursorPoint.current = null; setCursor(null); }}>
                    {display.filter(element => element.kind !== 'comment' || tool === 'select' || tool === 'eraser').map(element => <Mark key={element.id} element={element} width={dimensions.width} height={dimensions.height} number={comments.findIndex(item => item.id === element.id) + 1} selected={selected === element.id && tool === 'select'} />)}
                    {entry?.kind === 'text' && entry.text && <Mark element={{ id: 'pending', kind: 'text', point: entry.point, text: entry.text, color, size: .045 }} width={dimensions.width} height={dimensions.height} number={0} selected={false} />}
                    {cursor && brushActive && <circle className={styles.brushCursor} cx={cursor[0] * dimensions.width} cy={cursor[1] * dimensions.height} r={currentDiameter * Math.max(dimensions.width, dimensions.height) / 2} fill={tool === 'eraser' ? '#ffffff12' : `${tool === 'erase' ? EDIT_ERASE_COLOR : color}18`} />}
                </svg>
                {tool !== 'select' && tool !== 'eraser' && comments.map((element, index) => <button key={element.id} type="button" className={styles.commentPin} data-passive={brushActive || undefined} style={{ left: `${element.point[0] * 100}%`, top: `${element.point[1] * 100}%` }} aria-label={`Edit comment ${index + 1}: ${element.text}`} title={element.text} disabled={busy} onClick={() => { const document = commitEntry(); if (!document) return; const saved = document.elements.find(item => item.id === element.id); if (!saved || !('point' in saved)) return; setTool('comment'); setEntry({ id: saved.id, point: saved.point, text: saved.text, kind: 'comment' }); }}>{index + 1}</button>)}
                {entry?.kind === 'comment' && !entry.id && <span className={styles.commentPin} style={{ left: `${entry.point[0] * 100}%`, top: `${entry.point[1] * 100}%` }} aria-hidden="true">{comments.length + 1}</span>}
                {entry && <div className={large ? styles.anchoredEntry : 'absolute inset-x-2 bottom-2 z-10'} data-flip={large && entry.point[0] > .58 || undefined} data-up={large && entry.point[1] > .8 || undefined} style={large ? { '--anchor-x': `${entry.point[0] * 100}%`, '--anchor-y': `${entry.point[1] * 100}%` } as React.CSSProperties : undefined} onPointerDown={event => event.stopPropagation()}>
                    <div className={styles.commentBubble}>
                        <label htmlFor={`${id}-text`} className="sr-only">{entry.kind === 'comment' ? 'Comment' : 'Text to add'}</label>
                        <input id={`${id}-text`} autoFocus value={entry.text} maxLength={entry.kind === 'comment' ? 240 : 160} onChange={event => setEntry({ ...entry, text: event.target.value })} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); commitEntry(); surface.current?.focus(); } if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setEntry(null); surface.current?.focus(); } }} placeholder={entry.kind === 'comment' ? 'Add a comment…' : 'Add text…'} />
                        <button type="button" disabled={!entry.text.trim() || busy} aria-label={entry.kind === 'comment' ? 'Save comment' : 'Save text'} onClick={() => { commitEntry(); surface.current?.focus(); }}><Check aria-hidden="true" /></button>
                        {entry.id && <button type="button" aria-label="Delete comment" onClick={() => { editor.change({ ...editor.document, elements: editor.document.elements.filter(item => item.id !== entry.id) }); setEntry(null); }}><Trash2 aria-hidden="true" /></button>}
                        <button type="button" aria-label="Cancel comment" onClick={() => setEntry(null)}><X aria-hidden="true" /></button>
                    </div>
                </div>}
            </>}
            {!large && !focused && !tool && <button type="button" disabled={busy} className={styles.openImage} aria-label="Open image editor" onClick={event => expandEditor(event?.currentTarget)}><Expand aria-hidden="true" /></button>}
            {!large && canRemoveSource && <button type="button" disabled={busy} className={styles.removeSource} aria-label="Remove image 1" onClick={() => { if (busy) return; cancelGesture(); setEntry(null); setTool(null); setSelected(null); setImageReady(false); onRemove(0); }}><X aria-hidden="true" /></button>}
        </div>
    </div>;
    const resizeMenu = <Popover.Root open={resizeOpen} onOpenChange={setResizeOpen}>
        <Popover.Trigger asChild><button type="button" className={focused ? undefined : inlineToolButton} disabled={busy} aria-label="Resize" data-active={editor.document.resize || aspectRatio !== originalAspectRatio || undefined}><Crop size={14} aria-hidden="true" />Resize</button></Popover.Trigger>
        <Popover.Portal><Popover.Content side="top" align="end" sideOffset={10} collisionPadding={12} className={styles.resizeMenu} aria-label="Output format">
            {formats.map(format => {
                const locked = !unlocked && format.value !== '16:9';
                return <button key={format.value} type="button" disabled={busy} aria-label={locked ? `${format.label} ${format.value}. Plus plan required. View plans.` : undefined} aria-pressed={aspectRatio === format.value && Boolean(editor.document.resize)} onClick={() => { if (locked) { if (!commitEntry()) return; skipFocusRestore.current = true; cancelGesture(); setResizeOpen(false); setFocused(false); setShowUpgrade(true); return; } onAspectRatioChange(format.value); editor.change({ ...editor.document, resize: true }); setResizeOpen(false); }}>
                    <span className={styles.formatIcon} aria-hidden="true"><span style={{ aspectRatio: format.value.replace(':', ' / '), width: format.value === '16:9' ? 22 : format.value === '4:3' ? 20 : format.value === '1:1' ? 18 : format.value === '3:4' ? 15 : 11 }} /></span><span>{format.label}</span><span className={styles.formatRatio}>{format.value}</span>{locked ? <span className="inline-flex items-center gap-1 rounded bg-pink-400/10 px-1.5 py-1 text-[10px] text-pink-300"><Lock size={10} aria-hidden="true" />Plus</span> : aspectRatio === format.value && editor.document.resize ? <Check aria-hidden="true" /> : null}
                </button>;
            })}
            {(editor.document.resize || aspectRatio !== originalAspectRatio) && <button type="button" className={styles.resetFormat} onClick={() => { editor.change({ ...editor.document, resize: false }); onAspectRatioChange(originalAspectRatio); setResizeOpen(false); }}>Reset format</button>}
        </Popover.Content></Popover.Portal>
    </Popover.Root>;
    const primaryToolbar = <div className={focused ? styles.toolbar : 'flex min-w-0 flex-1 flex-wrap items-center gap-0.5'} role="group" aria-label="Image editing tools">
        <button type="button" className={focused ? undefined : inlineToolButton} disabled={busy} aria-pressed={markupOpen} onClick={() => choose(markupOpen ? null : 'draw')}><PencilLine size={15} aria-hidden="true" />Markup</button>
        <button type="button" className={focused ? undefined : inlineToolButton} disabled={busy} aria-pressed={tool === 'comment'} onClick={() => choose(tool === 'comment' ? null : 'comment')}><MessageSquare size={15} aria-hidden="true" />Comment</button>
        <button type="button" className={focused ? undefined : inlineToolButton} disabled={busy || !onSend} title="Remove background · 1 credit" onClick={removeBackground}><ImageMinus size={14} aria-hidden="true" />Remove BG</button>
        <button type="button" className={focused ? undefined : inlineToolButton} disabled={busy} aria-pressed={tool === 'erase'} onClick={() => choose(tool === 'erase' ? null : 'erase')}><Eraser size={15} aria-hidden="true" />Erase</button>
        {resizeMenu}
    </div>;
    const undoButtons = <><button type="button" disabled={busy || !editor.canUndo} aria-label="Undo markup" title="Undo" onClick={() => { cancelGesture(); editor.undo(); }}><Undo2 aria-hidden="true" /></button><button type="button" disabled={busy || !editor.canRedo} aria-label="Redo markup" title="Redo" onClick={() => { cancelGesture(); editor.redo(); }}><Redo2 aria-hidden="true" /></button></>;
    const contextualTools = markupOpen ? <div className={focused ? styles.markupToolbar : inlineContextToolbar} role="group" aria-label="Markup tools">
        {focused && <GripVertical className={styles.grip} aria-hidden="true" />}
        {[{ id: 'select', label: 'Select and move marks', icon: MousePointer2 }, { id: 'draw', label: 'Draw', icon: PencilLine }, { id: 'text', label: 'Add text', icon: Type }].map(({ id: mode, label, icon: Icon }) => <button key={mode} type="button" disabled={busy} aria-label={label} title={label} aria-pressed={tool === mode} onClick={() => choose(mode as Tool)}><Icon aria-hidden="true" /></button>)}
        <Popover.Root open={shapesOpen} onOpenChange={setShapesOpen}><Popover.Trigger asChild><button type="button" disabled={busy} aria-label="Draw a shape" title="Shapes" aria-pressed={tool === 'shape'}><Shapes aria-hidden="true" /></button></Popover.Trigger><Popover.Portal><Popover.Content side="top" sideOffset={10} className={styles.shapeMenu} aria-label="Shape type">{[{ value: 'rectangle', label: 'Rectangle', icon: Square }, { value: 'ellipse', label: 'Circle', icon: Circle }, { value: 'arrow', label: 'Arrow', icon: ArrowUpRight }].map(({ value, label, icon: Icon }) => <button key={value} type="button" aria-pressed={shape === value} onClick={() => { setShape(value as Shape); choose('shape'); }}><Icon aria-hidden="true" />{label}</button>)}</Popover.Content></Popover.Portal></Popover.Root>
        <Popover.Root open={colorsOpen} onOpenChange={setColorsOpen}><Popover.Trigger asChild><button type="button" disabled={busy} className={styles.colorButton} aria-label="Choose markup color"><span className="block size-4 rounded-full border border-white/25" style={{ background: color }} /></button></Popover.Trigger><Popover.Portal><Popover.Content side="top" sideOffset={10} className={styles.palette} aria-label="Markup colors">{palette.map(item => <button key={item.value} type="button" style={{ background: item.value }} aria-label={item.label} aria-pressed={color === item.value} onClick={() => { setColor(item.value); setColorsOpen(false); }} />)}</Popover.Content></Popover.Portal></Popover.Root>
        <button type="button" disabled={busy} aria-label="Erase markup" title="Erase markup" aria-pressed={tool === 'eraser'} onClick={() => choose('eraser')}><Eraser aria-hidden="true" /></button>
        <span className={styles.separator} aria-hidden="true" />{undoButtons}<span className={styles.separator} aria-hidden="true" />
        <button type="button" aria-label="Close markup tools" title="Done" onClick={closeEditor}><X aria-hidden="true" />{!focused && <span className="text-[11px]">Done</span>}</button>
    </div> : tool === 'comment' || tool === 'erase' ? <div className={focused ? styles.contextToolbar : inlineContextToolbar} role="group" aria-label={tool === 'comment' ? 'Comment controls' : 'Erase controls'}>
        {focused && <GripVertical className={styles.grip} aria-hidden="true" />}
        {tool === 'comment' ? <span>Click on the image to add comments</span> : undoButtons}
        {focused && <button type="button" className={styles.send} disabled={busy || !onSend || (!canSend && !entry?.text.trim())} onClick={requestSend}>Send</button>}
        <button type="button" aria-label="Close image tools" onClick={closeEditor}><X aria-hidden="true" />{!focused && <span className="text-[11px]">Done</span>}</button>
    </div> : focused ? primaryToolbar : null;
    return <div ref={inline} className={styles.editor} onKeyDown={focused ? undefined : keyboard}>
        <div className="overflow-hidden rounded-xl border border-white/[0.08]">
            <div className="flex min-h-12 items-center gap-1 border-b border-white/[0.05] bg-white/[0.02] p-1.5">
                {!focused && primaryToolbar}
                <button type="button" disabled={busy} className="ml-auto inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-white/45 hover:bg-white/5 hover:text-white disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-pink-400" aria-label="Expand image editor" title="Expand editor" onClick={event => expandEditor(event?.currentTarget)}><Expand size={15} aria-hidden="true" /></button>
            </div>
            {!focused && tool && <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.05] bg-white/[0.02] px-2 py-1.5">
                {contextualTools}
                {brushActive && <div className="flex items-center gap-2 px-1 text-[10px] text-white/45">
                    <label htmlFor={`${id}-brush`}>Brush size</label>
                    <input id={`${id}-brush`} type="range" min={MIN_EDIT_BRUSH_SIZE * 1000} max={MAX_EDIT_BRUSH_SIZE * 1000} step="1" value={Math.round(brushSize * 1000)} disabled={busy || painting} aria-label="Brush size" aria-valuetext={`${Math.round(brushSize * 100)}% of image size`} onChange={event => updateBrush(Number(event.target.value) / 1000)} className="h-4 w-24 cursor-pointer accent-pink-400 disabled:opacity-35" />
                    <output htmlFor={`${id}-brush`} className="w-6 tabular-nums">{Math.round(brushSize * 100)}%</output>
                </div>}
            </div>}
            {renderImage(false)}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2" data-edit-references tabIndex={-1} role="group" aria-label="Reference images">
            <span className="mr-1 text-[11px] text-white/45">References <span className="ml-1 text-[10px] text-white/30">{images.length > 1 ? `${images.length - 1}/6` : 'Optional'}</span></span>
            {images.slice(1).map((url, index) => <div key={url} className="relative shrink-0"><img src={url} alt={`Reference ${index + 1}`} width={44} height={32} style={{ width: 44, height: 32, objectFit: 'cover' }} className="rounded-md border border-white/10" /><button type="button" disabled={busy} aria-label={`Remove image ${index + 2}`} onClick={() => onRemove(index + 1)} className="absolute -right-1 -top-1 inline-flex size-4 items-center justify-center rounded-full border border-white/15 bg-[#19191c] text-white/75 hover:text-white disabled:opacity-35"><X size={10} aria-hidden="true" /></button></div>)}
            <div className="ml-auto"><EditReferencePicker limit={7 - images.length} disabled={busy} onAdd={onAdd} onSelectSaved={onSelectSaved} /></div>
        </div>
        {error && !focused && <p role="alert" className={styles.error}>{error}</p>}
        <Dialog.Root open={focused} onOpenChange={open => { if (open) setFocused(true); else closeEditor(); }}>
            <Dialog.Portal>
                <Dialog.Overlay className={styles.focusOverlay} />
                <Dialog.Content {...drop.handlers} className={styles.focusContent} onKeyDown={keyboard} onCloseAutoFocus={event => { event.preventDefault(); if (!focused) setTool(null); if (!skipFocusRestore.current) (returnFocus.current?.isConnected ? returnFocus.current : inline.current?.querySelector<HTMLButtonElement>('[aria-label="Open image editor"]'))?.focus(); }} onEscapeKeyDown={event => { if (entry) { event.preventDefault(); if ((event.target as HTMLElement).closest?.('input')) { setEntry(null); surface.current?.focus(); } else commitEntry(); } }}>
                    <Dialog.Title className="sr-only">Edit image</Dialog.Title>
                    <Dialog.Description className="sr-only">Edit the image using the floating toolbar. Brush size is adjustable on the left. Changes are kept when you close this view.</Dialog.Description>
                    <button type="button" className={styles.closeEditor} aria-label="Close image editor" onClick={closeEditor}><X aria-hidden="true" /></button>
                    {renderImage(true)}
                    {brushActive && <div className={styles.brushRail}>
                        <label htmlFor={`${id}-brush`}>Size</label>
                        <input id={`${id}-brush`} type="range" min={MIN_EDIT_BRUSH_SIZE * 1000} max={MAX_EDIT_BRUSH_SIZE * 1000} step="1" value={Math.round(brushSize * 1000)} disabled={busy || painting} aria-label="Brush size" aria-valuetext={`${Math.round(brushSize * 100)}% of image size`} onChange={event => updateBrush(Number(event.target.value) / 1000)} />
                        <output htmlFor={`${id}-brush`}>{Math.round(brushSize * 100)}%</output>
                    </div>}
                    <div className={styles.floatingControls}>
                        {contextualTools}
                        {error && <p role="alert" className={styles.error}>{error}</p>}
                    </div>
                    {drop.hovering && <div className={styles.focusDrop} role="status">{busy ? 'Wait for this edit to finish' : images.length >= 7 ? 'All image slots are in use' : 'Drop images to add references'}</div>}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
        <UpgradePopup isOpen={showUpgrade} onClose={() => setShowUpgrade(false)} feature="formats" restoreFocus={() => inline.current?.querySelector<HTMLButtonElement>('[aria-label="Resize"]')?.focus()} />
    </div>;
}
