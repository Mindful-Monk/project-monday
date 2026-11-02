/** Titles and keyword searches share the existing daily allowance (UTC). */
export function getDailyToolLimit(): number {
    const configured = process.env.DAILY_IMAGE_EDIT_LIMIT;
    if (configured === undefined || configured.trim() === '') return 2;
    const value = Number(configured);
    return Number.isSafeInteger(value) && value >= 0 ? value : 2;
}
export function toolUsage(user: { imageEditUsed?: number; usageLastResetDate?: Date | string; subscriptionStatus?: string }, dailyLimit = getDailyToolLimit(), now = new Date()) {
    const reset = user.usageLastResetDate ? new Date(user.usageLastResetDate) : undefined;
    const sameDay = reset && Number.isFinite(reset.getTime()) && reset.toISOString().slice(0, 10) === now.toISOString().slice(0, 10);
    const used = sameDay ? Math.max(0, user.imageEditUsed || 0) : 0;
    const remaining = Math.max(0, dailyLimit - used);
    const resetsAt = new Date(now); resetsAt.setUTCHours(24, 0, 0, 0);
    return { used, dailyLimit, remaining, resetsAt: resetsAt.toISOString(), isFree: remaining > 0 && user.subscriptionStatus !== 'expired' };
}
export function toolLimitMessage(dailyLimit = getDailyToolLimit()): string {
    return `You have used today's ${dailyLimit} free title and keyword requests. Your shared allowance resets at midnight UTC. Add credits to continue for 1 credit per request.`;
}
