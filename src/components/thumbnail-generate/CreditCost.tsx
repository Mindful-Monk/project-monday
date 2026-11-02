import CreditIcon from '@/components/CreditIcon';
import studio from './StudioComposer.module.css';

export default function CreditCost({ count, id, className = '' }: { count: string | number; id?: string; className?: string }) {
    const label = `${count} ${String(count) === '1' ? 'credit' : 'credits'}`;
    return <span id={id} role="img" aria-label={label} title={label} className={`${studio.creditCost} ${className}`}>
        <CreditIcon /><span aria-hidden="true">{count}</span>
    </span>;
}
