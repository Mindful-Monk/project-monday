import { fromCreditUnits, isCreditAmount, toCreditUnits } from './credits';

interface CreditBalance {
    credits?: number;
    subscriptionCredits?: number;
    creditUnits?: number;
    subscriptionCreditUnits?: number;
}

/** Old accounts keep their value and acquire canonical fields on their next balance write. */
export function getCreditBalanceUnits(user: CreditBalance) {
    const purchased = user.creditUnits ?? toCreditUnits(user.credits ?? 0);
    const subscription = user.subscriptionCreditUnits ?? toCreditUnits(user.subscriptionCredits ?? 0);
    if (!isCreditAmount(fromCreditUnits(purchased)) || !isCreditAmount(fromCreditUnits(subscription))) throw new RangeError('Invalid credit balance.');
    return { purchased, subscription };
}

/** Decimal mirrors preserve the existing API/session contract; never increment them directly. */
export function creditBalanceFields(purchased: number, subscription: number) {
    const credits = fromCreditUnits(purchased), subscriptionCredits = fromCreditUnits(subscription);
    if (!isCreditAmount(credits) || !isCreditAmount(subscriptionCredits)) throw new RangeError('Invalid credit balance.');
    return { creditUnits: purchased, subscriptionCreditUnits: subscription, credits, subscriptionCredits };
}

export function grantPurchasedCredits(user: CreditBalance, amount: number) {
    const balance = getCreditBalanceUnits(user);
    Object.assign(user, creditBalanceFields(balance.purchased + toCreditUnits(amount), balance.subscription));
}

export function grantSubscriptionCredits(user: CreditBalance, amount: number, replace = false) {
    const balance = getCreditBalanceUnits(user);
    Object.assign(user, creditBalanceFields(balance.purchased, (replace ? 0 : balance.subscription) + toCreditUnits(amount)));
}

export function reserveCreditBalance(user: CreditBalance, cost: number) {
    const { purchased, subscription } = getCreditBalanceUnits(user);
    const units = toCreditUnits(cost);
    if (purchased + subscription < units) throw new RangeError('Not enough credits.');
    const reservedSubscriptionCreditUnits = Math.min(subscription, units);
    const reservedCreditUnits = units - reservedSubscriptionCreditUnits;
    return {
        balance: creditBalanceFields(purchased - reservedCreditUnits, subscription - reservedSubscriptionCreditUnits),
        reservation: {
            reservedCreditUnits, reservedSubscriptionCreditUnits,
            reservedCredits: fromCreditUnits(reservedCreditUnits),
            reservedSubscriptionCredits: fromCreditUnits(reservedSubscriptionCreditUnits),
        },
    };
}
