/** Public amounts are credits; arithmetic and stored balances use integer hundredths. */
export const CREDIT_SCALE = 100;
export const MAX_CREDITS = 1_000_000_000;

export function toCreditUnits(amount: number): number {
    if (!Number.isFinite(amount) || amount < 0) throw new RangeError('Invalid credit amount.');
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(amount));
    if (!match) throw new RangeError('Credits support at most two decimal places.');
    const units = Number(match[1]) * CREDIT_SCALE + Number((match[2] || '').padEnd(2, '0'));
    if (!Number.isSafeInteger(units)) throw new RangeError('Invalid credit amount.');
    return units;
}

export function fromCreditUnits(units: number): number {
    if (!Number.isSafeInteger(units) || units < 0) throw new RangeError('Invalid credit units.');
    return units / CREDIT_SCALE;
}

export function isCreditAmount(value: number): boolean {
    try { toCreditUnits(value); return value <= MAX_CREDITS; } catch { return false; }
}

export function addCredits(...amounts: number[]): number {
    return fromCreditUnits(amounts.reduce((total, amount) => total + toCreditUnits(amount), 0));
}

export function creditShortfall(cost: number, balance: number): number {
    return fromCreditUnits(Math.max(0, toCreditUnits(cost) - toCreditUnits(balance)));
}

export function sameCredits(a: number, b: number): boolean { return toCreditUnits(a) === toCreditUnits(b); }

export function formatCredits(amount: number): string {
    return amount.toLocaleString('en-US', { maximumFractionDigits: 2 });
}
