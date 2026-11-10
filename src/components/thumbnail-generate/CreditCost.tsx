import CreditIcon from '@/components/CreditIcon';
import studio from './StudioComposer.module.css';
import { formatCredits } from '@/lib/credits';

export default function CreditCost({ count, id, className = '', showLabel = false }: { count: string | number; id?: string; className?: string; showLabel?: boolean }) {
    const amount = typeof count === 'number' ? formatCredits(count) : count;
    const label = `${amount} ${String(count) === '1' ? 'credit' : 'credits'}`;
    return <span id={id} role="img" aria-label={label} title={label} className={`${studio.creditCost} ${className}`}>
        <CreditIcon /><span aria-hidden="true">{showLabel ? label : amount}</span>
    </span>;
}
