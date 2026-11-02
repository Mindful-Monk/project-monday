'use client';
import { UpgradePopup } from './UpgradePopup';

export function SubscriptionExpiredMessage({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    return <UpgradePopup isOpen={isOpen} onClose={onClose} kind="expired" />;
}
