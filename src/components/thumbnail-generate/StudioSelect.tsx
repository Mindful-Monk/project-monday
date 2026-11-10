'use client';

import { forwardRef, useState, type ComponentPropsWithoutRef } from 'react';
import { ChevronDown, Lock, type LucideIcon } from 'lucide-react';
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup,
    DropdownMenuRadioItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import studio from './StudioComposer.module.css';

export interface StudioSelectOption {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
    locked?: boolean;
    planLabel?: string;
    icon?: LucideIcon;
}
interface Props extends Omit<ComponentPropsWithoutRef<'button'>, 'value' | 'onChange' | 'children'> {
    value: string;
    options: readonly StudioSelectOption[];
    onValueChange: (value: string) => void;
    compact?: boolean;
    align?: 'start' | 'center' | 'end';
    showIndicator?: boolean;
    variant?: 'default' | 'settings';
    onLockedSelect?: (option: StudioSelectOption) => void;
    triggerIcon?: LucideIcon;
}

/** Styled radio menu with Radix keyboard, focus, typeahead and dismissal behavior. */
const StudioSelect = forwardRef<HTMLButtonElement, Props>(function StudioSelect({ value, options, onValueChange, onLockedSelect, disabled, compact, align = 'start', showIndicator = true, variant = 'default', className, triggerIcon: TriggerIcon, ...props }, ref) {
    const [open, setOpen] = useState(false);
    const selected = options.find(option => option.value === value);
    const settings = variant === 'settings';
    return <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
            <button {...props} ref={ref} type="button" disabled={disabled} className={`${settings ? studio.settingsSelect : `${studio.selectTrigger} ${compact ? studio.selectCompact : ''}`} ${className || ''}`}>
                {TriggerIcon && <TriggerIcon aria-hidden="true" />}
                <span className={settings ? 'min-w-0 truncate' : studio.selectValue}>{selected?.label || 'Choose an option'}</span>
                {selected?.locked && <Lock className="ml-auto h-3 w-3 shrink-0 text-pink-300" aria-hidden="true" />}
                {disabled ? <Lock className="h-3 w-3 shrink-0" aria-hidden="true" /> : <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} sideOffset={7} collisionPadding={12} className={settings ? 'z-[70] max-h-[min(360px,var(--radix-dropdown-menu-content-available-height,360px))] w-[max(220px,var(--radix-dropdown-menu-trigger-width))] max-w-[calc(100vw-24px)] overflow-y-auto rounded-xl border border-white/10 bg-[#121214] p-1 text-white shadow-2xl' : studio.selectMenu}>
            <DropdownMenuRadioGroup value={value} onValueChange={next => {
                if (!disabled && options.some(option => option.value === next && !option.disabled && !option.locked)) onValueChange(next);
            }}>
                {options.map(option => <DropdownMenuRadioItem key={option.value} value={option.value} textValue={option.label} disabled={option.disabled} showIndicator={showIndicator} aria-label={option.locked ? `${option.label}. ${option.planLabel || 'Upgrade'} required. View plans.` : undefined} onSelect={event => { if (option.locked) { event.preventDefault(); setOpen(false); onLockedSelect?.(option); } }} className={settings ? `min-h-10 rounded-lg border border-transparent py-2 pr-2.5 text-xs text-white/75 outline-none data-[highlighted]:bg-white/[0.05] data-[state=checked]:border-pink-400/15 data-[state=checked]:bg-pink-400/[0.06] data-[state=checked]:text-pink-300 data-[disabled]:opacity-35 ${showIndicator ? 'pl-7' : 'pl-2.5'}` : `${studio.selectOption} ${showIndicator ? '' : studio.selectOptionWithoutIndicator}`}>
                    {option.icon && <option.icon className={studio.selectOptionIcon} aria-hidden="true" />}
                    <span className={settings ? 'flex min-w-0 flex-1 flex-col gap-0.5' : studio.selectOptionCopy}>
                        <span className={settings ? 'text-xs font-medium' : studio.selectOptionLabel}>{option.label}</span>
                        {option.description && <span className={settings ? 'text-[10px] leading-relaxed text-white/40' : studio.selectOptionDescription}>{option.description}</span>}
                    </span>
                    {option.locked ? <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-md bg-pink-400/10 px-1.5 py-1 text-[10px] font-medium text-pink-300"><Lock size={10} aria-hidden="true" />{option.planLabel || 'Upgrade'}</span> : option.disabled && <Lock className="ml-auto h-3 w-3 shrink-0" aria-hidden="true" />}
                </DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
        </DropdownMenuContent>
    </DropdownMenu>;
});
export default StudioSelect;
