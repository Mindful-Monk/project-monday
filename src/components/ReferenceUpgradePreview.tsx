import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import styles from './ReferenceUpgradePreview.module.css';

export default function ReferenceUpgradePreview() {
    return <div className={styles.preview} role="group" aria-label="Example of using a reference to guide a new thumbnail">
        <figure className={styles.result}>
            <figcaption className={styles.resultLabel}>Your thumbnail</figcaption>
            <div className={styles.imageFrame}><Image src="/media/upgrade-plan-referencepopup2.webp" alt="A new jungle survival thumbnail featuring a different creator holding worms and a Day 30 sign" width={1365} height={768} sizes="(max-width: 560px) 72vw, 400px" className={styles.image} /></div>
        </figure>
        <figure className={styles.reference}>
            <figcaption className={styles.referenceLabel}>Reference <ArrowUpRight size={14} aria-hidden="true" /></figcaption>
            <div className={styles.imageFrame}><Image src="/media/upgrade-plan-referencepopup1.webp" alt="Reference thumbnail with a creator, a torch and a spider in a jungle" width={1280} height={720} sizes="(max-width: 560px) 40vw, 220px" className={styles.image} /></div>
        </figure>
    </div>;
}
