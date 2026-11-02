'use client';
import { UpgradePopup } from './UpgradePopup';

export function InsufficientCreditsMessage({ isOpen, onClose, requiredCredits }: { isOpen: boolean; onClose: () => void; requiredCredits?: number }) {
    return <UpgradePopup isOpen={isOpen} onClose={onClose} kind="credits" requiredCredits={requiredCredits} />;
}
