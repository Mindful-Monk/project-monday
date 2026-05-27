import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Type, PenLine, FileText, Link2, PlayIcon } from 'lucide-react';

export type InputMode = 'videoTitle' | 'prompt' | 'script' | 'videoLink';

interface InputModeSelectorProps {
    value: InputMode;
    onChange: (mode: InputMode) => void;
    disabled?: boolean;
}

const MODES: { key: InputMode; label: string; icon: React.FC<{ className?: string; size?: number; strokeWidth?: number }> }[] = [
    { key: 'videoTitle', label: 'Video Title', icon: PlayIcon },
    { key: 'prompt', label: 'Prompt', icon: PenLine },
    { key: 'script', label: 'Video Script', icon: FileText },
    { key: 'videoLink', label: 'YouTube Link', icon: Link2 },
];

export const InputModeSelector: React.FC<InputModeSelectorProps> = ({ value, onChange, disabled }) => {
    const [open, setOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState({ top: 0, left: 0 });

    const current = MODES.find(m => m.key === value) ?? MODES[0];

    // Position dropdown above the trigger button
    const updatePosition = useCallback(() => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        setPos({
            top: rect.top - 8, // 8px gap above trigger
            left: rect.left,
        });
    }, []);

    // Close on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            const target = e.target as Node;
            if (
                triggerRef.current && !triggerRef.current.contains(target) &&
                dropdownRef.current && !dropdownRef.current.contains(target)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // Update position when opened or on scroll/resize
    useEffect(() => {
        if (!open) return;
        updatePosition();
        window.addEventListener('scroll', updatePosition, true);
        window.addEventListener('resize', updatePosition);
        return () => {
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
        };
    }, [open, updatePosition]);

    if (disabled) return null;

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                onClick={() => setOpen(!open)}
                className={`
                    flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium
                    ransition-all duration-150 cursor-pointer select-none whitespace-nowrap
                      text-white/60
                    hover:bg-white/[0.07] hover:text-white/80
                    ${open ? 'bg-white/[0.07] text-white/80 border-white/[0.14]' : ''}
                `}
            >
                {/* <current.icon size={13} strokeWidth={2} className="text-white/40" /> */}
                <span className="hidden md:inline">{current.label}</span>
                <ChevronDown
                    size={12}
                    strokeWidth={2.5}
                    className={`text-white/30 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                />
            </button>

            {/* Portal dropdown — rendered at body level to avoid overflow clipping */}
            {open && createPortal(
                <div
                    ref={dropdownRef}
                    className="fixed z-[9999] w-44 p-1 bg-[#1a1a1a] border border-white/[0.08] rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
                    style={{
                        top: pos.top,
                        left: pos.left,
                        transform: 'translateY(-100%)',
                    }}
                >
                    {MODES.map(({ key, label, icon: Icon }) => {
                        const isActive = key === value;
                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => {
                                    onChange(key);
                                    setOpen(false);
                                }}
                                className={`
                                    w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium
                                    transition-colors cursor-pointer
                                    ${isActive
                                        ? 'bg-[#FF2D87]/10 text-[#FF2D87]'
                                        : 'text-[#A1A1AA] hover:text-white hover:bg-white/[0.06]'
                                    }
                                `}
                            >
                                <Icon size={14} strokeWidth={1.75} className={isActive ? 'text-[#FF2D87]' : 'text-white/40'} />
                                {label}
                                {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#FF2D87]" />}
                            </button>
                        );
                    })}
                </div>,
                document.body
            )}
        </>
    );
};
