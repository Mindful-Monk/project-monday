'use client';
import { useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { getImageModelPriceLabel, type ImageModel } from '@/lib/imageModels';
import studio from './StudioComposer.module.css';
import ModelLogo from './ModelLogo';
import CreditCost from './CreditCost';

export default function ImageModelPicker({ models, value, onChange, disabled }: {
    models: ImageModel[]; value: string; onChange: (id: string) => void;
    disabled?: boolean;
}) {
    const [open, setOpen] = useState(false), [search, setSearch] = useState('');
    const list = useRef<HTMLDivElement>(null);
    const selected = models.find(model => model.id === value);
    const matches = models.filter(model => `${model.name} ${model.provider} ${model.id} ${model.isFree ? 'free' : ''}`.toLowerCase().includes(search.toLowerCase().trim()));
    return <Popover open={open} onOpenChange={next => { setOpen(next); if (!next) setSearch(''); }}>
        <PopoverTrigger asChild><button type="button" disabled={disabled} className={`${studio.toolButton} ${studio.imageModelTrigger}`} aria-label={`Image model: ${selected?.name || 'Choose a model'}`}>
            <ModelLogo src={selected?.logo} invert={selected?.logoInvert} inline /><span className={studio.imageModelName}>{selected?.name || 'Choose model'}</span>{selected?.isFree && <span className={studio.freeBadge}>Free</span>}<ChevronDown className="!size-3" aria-hidden="true" />
        </button></PopoverTrigger>
        <PopoverContent side="top" align="start" sideOffset={10} collisionPadding={12} className={studio.imageModelMenu} aria-label="Choose an image model" onKeyDown={event => {
            const buttons = Array.from(list.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') || []);
            const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
            if (!buttons.length || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) || index < 0 && !event.key.startsWith('Arrow')) return;
            event.preventDefault();
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : event.key === 'ArrowDown' ? (index + 1) % buttons.length : (index < 0 ? buttons.length - 1 : (index - 1 + buttons.length) % buttons.length);
            buttons[next]?.focus({ preventScroll: true }); buttons[next]?.scrollIntoView({ block: 'nearest' });
        }}>
            <div className={studio.modelSearch}><Search size={16} aria-hidden="true" /><input aria-label="Search image models" placeholder="Find a model…" value={search} onChange={event => setSearch(event.target.value)} /></div>
            <div className={studio.modelMenuHeading}><span>Image models</span><span>{models.length} available</span></div>
            <div ref={list} className={studio.modelList} role="group" aria-label="Available models">
                {matches.map(model => <button key={model.id} type="button" aria-pressed={model.id === value} disabled={Boolean(model.unavailableReason)} title={model.unavailableReason || model.description} className={studio.modelChoice} onClick={() => { onChange(model.id); setOpen(false); setSearch(''); }}>
                    <ModelLogo src={model.logo} invert={model.logoInvert} />
                    <span className={studio.modelChoiceCopy}><strong>{model.name}</strong><small>{model.description || model.provider}</small>{model.minReferences > 0 && <span className={studio.modelRequirement}>Requires an attached image</span>}</span>
                    <span className={studio.modelRowMeta}>{model.isFree ? <span className={studio.freeBadge}>Free</span> : <CreditCost count={getImageModelPriceLabel(model, false)} className={studio.modelPrice} />}<span className={studio.modelCheck}>{model.id === value && <Check size={15} aria-hidden="true" />}</span></span>
                </button>)}
                {!matches.length && <p className={studio.modelEmpty}>{models.length ? `No models match “${search}”.` : 'No image models are currently enabled.'}</p>}
            </div>
        </PopoverContent>
    </Popover>;
}
