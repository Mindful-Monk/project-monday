type Variant = 'composer' | 'editor' | 'images' | 'options' | 'projects';
const block = 'rounded-md bg-white/[0.06] motion-safe:animate-pulse';

export default function LoadingSkeleton({ variant, label, className = '', collapsed = false }: { variant: Variant; label: string; className?: string; collapsed?: boolean }) {
    return <div role="status" className={className}>
        <span className="sr-only">{label}</span>
        <div aria-hidden="true">
            {variant === 'projects' ? collapsed ? <div className={`${block} mx-auto h-8 w-8 rounded-lg`} /> : <div className="grid gap-1 px-2 py-2">
                {[80, 65, 90, 58, 74].map(width => <div key={width} className="flex h-8 items-center gap-2"><div className={`${block} h-3 w-3 shrink-0`} /><div className={`${block} h-2.5`} style={{ width: `${width}%` }} /></div>)}
            </div> : variant === 'images' ? <div className="grid grid-cols-2 gap-3 py-4 sm:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 8 }, (_, index) => <div key={index} className="grid gap-2"><div className={`${block} aspect-square rounded-xl border border-white/[0.04]`} /><div className={`${block} h-2.5 w-2/3`} /></div>)}
            </div> : variant === 'options' ? <div className="grid gap-3.5 px-4 pb-4 pt-3.5 sm:px-5">
                <div className="grid gap-2"><div className={`${block} h-4 w-20`} /><div className={`${block} h-[72px] rounded-[10px]`} /></div>
                <div className="grid grid-cols-[minmax(0,1.15fr)_repeat(2,minmax(0,1fr))] gap-3 max-[479px]:grid-cols-2 max-[479px]:gap-2.5">
                    {[0, 1, 2].map(index => <div key={index} className={`grid min-w-0 gap-1.5 ${index === 0 ? 'max-[479px]:col-span-2' : ''}`}><div className={`${block} h-4 w-16`} /><div className={`${block} h-10 rounded-[10px]`} /></div>)}
                </div>
            </div> : <div className="grid gap-4 px-4 py-4 sm:px-5">
                {variant === 'editor' ? <><div className="flex gap-2">{[64, 72, 86, 58].map(width => <div key={width} className={`${block} h-8 max-w-[23%] rounded-lg`} style={{ width }} />)}</div><div className={`${block} aspect-video rounded-xl`} /></> : <div className="grid min-h-[88px] content-start gap-3 pt-2"><div className={`${block} h-4 w-3/5`} /><div className={`${block} h-3 w-2/5`} /></div>}
                <div className="flex items-center justify-between gap-4"><div className="flex flex-1 gap-2">{[0, 1, 2].map(index => <div key={index} className={`${block} h-8 w-16 rounded-full`} />)}</div><div className={`${block} h-9 w-9 shrink-0 rounded-xl`} /></div>
            </div>}
        </div>
    </div>;
}
