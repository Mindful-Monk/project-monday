'use client';
import { useRef, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, type LucideIcon } from 'lucide-react';

interface Props {
    open: boolean; onClose: () => void; title: ReactNode; description: ReactNode;
    eyebrow: string; icon: LucideIcon; children?: ReactNode; footer: ReactNode;
    closeDisabled?: boolean; restoreFocus?: () => void; visual?: ReactNode; compact?: boolean;
}

export default function PlanDialog({ open, onClose, title, description, eyebrow, icon: Icon, children, footer, closeDisabled = false, restoreFocus, visual, compact = false }: Props) {
    const heading = useRef<HTMLHeadingElement>(null);
    return <Dialog.Root open={open} onOpenChange={value => { if (!value && !closeDisabled) onClose(); }}>
        <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[150] bg-black/70 backdrop-blur-sm" />
            <Dialog.Content className={`fixed left-1/2 top-1/2 z-[151] max-h-[calc(100dvh-32px)] ${visual ? 'w-[min(560px,calc(100vw-32px))]' : 'w-[min(440px,calc(100vw-32px))]'} -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-white/10 bg-[#151518] text-white shadow-[0_24px_80px_rgba(0,0,0,0.5)] outline-none`}
                onOpenAutoFocus={event => { event.preventDefault(); heading.current?.focus(); }}
                onEscapeKeyDown={event => { if (closeDisabled) event.preventDefault(); }} onInteractOutside={event => { if (closeDisabled) event.preventDefault(); }}
                onCloseAutoFocus={event => { if (restoreFocus) { event.preventDefault(); restoreFocus(); } }}>
                {visual && <div className="overflow-hidden pt-8">{visual}</div>}
                <div className={`px-6 pb-5 sm:px-7 ${visual ? 'pt-5' : 'pt-6 sm:pt-7'}`}>
                    {visual && children}
                    {!visual && <div className={`${compact ? 'mb-4' : 'mb-5'} flex items-center gap-2.5 pr-8`}><span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-pink-400/10 text-pink-300"><Icon size={18} aria-hidden="true" /></span><span className={`text-xs font-medium ${compact ? 'text-white/60' : 'text-white/50'}`}>{eyebrow}</span></div>}
                    <Dialog.Title ref={heading} tabIndex={-1} className={`pr-3 font-semibold leading-snug tracking-tight text-white outline-none ${visual ? 'text-2xl sm:text-[28px]' : compact ? 'text-[24px]' : 'text-xl'}`}>{title}</Dialog.Title>
                    <Dialog.Description asChild><div className={`mt-2 text-sm leading-relaxed ${compact ? 'text-white/65' : 'text-white/55'}`}>{description}</div></Dialog.Description>
                    {!visual && children}
                </div>
                <div className={`px-6 sm:px-7 ${visual || compact ? 'pb-6' : 'border-t border-white/[0.06] bg-white/[0.015] py-5'}`}>{footer}</div>
                <Dialog.Close asChild><button type="button" disabled={closeDisabled} aria-label="Close dialog" className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-lg text-white/40 hover:bg-white/5 hover:text-white disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"><X size={17} aria-hidden="true" /></button></Dialog.Close>
            </Dialog.Content>
        </Dialog.Portal>
    </Dialog.Root>;
}
