/** Deterministic, client-safe error messages. Never call a paid model to report a failure. */
export interface GenerationError {
    code: string;
    message: string;
    /** Retrying unchanged input is useful only for temporary failures. */
    canRetry: boolean;
    variant: 'error' | 'warning';
}
const errors: Record<string, GenerationError> = {
    content_restricted: { code: 'content_restricted', message: 'This request was blocked by the image safety filter. Change your prompt or reference images, then try again.', canRetry: false, variant: 'warning' },
    invalid_image: { code: 'invalid_image', message: 'One of your images could not be read. Upload a clear JPG, PNG or WebP image, then try again.', canRetry: false, variant: 'warning' },
    image_too_large: { code: 'image_too_large', message: 'One of your images is too large. Use images under 10 MB and try again.', canRetry: false, variant: 'warning' },
    invalid_settings: { code: 'invalid_settings', message: 'These image settings are not supported. Choose an available model and aspect ratio, then try again.', canRetry: false, variant: 'warning' },
    concurrent_limit: { code: 'concurrent_limit', message: 'Wait for one of your current generations to finish, then send this request again.', canRetry: false, variant: 'warning' },
    insufficient_credits: { code: 'insufficient_credits', message: 'You do not have enough credits for this request. Add credits or choose a lower-cost model.', canRetry: false, variant: 'warning' },
    subscription_expired: { code: 'subscription_expired', message: 'Your subscription has expired. Renew your plan to continue.', canRetry: false, variant: 'warning' },
    session_expired: { code: 'session_expired', message: 'Your session has expired. Sign in again to continue.', canRetry: false, variant: 'warning' },
    service_busy: { code: 'service_busy', message: 'Image generation is busy right now. Wait a minute, then try again.', canRetry: true, variant: 'error' },
    timeout: { code: 'timeout', message: 'This request took too long to finish. Please try again.', canRetry: true, variant: 'error' },
    service_unavailable: { code: 'service_unavailable', message: 'Generation is temporarily unavailable. Please try again later.', canRetry: true, variant: 'error' },
    generation_failed: { code: 'generation_failed', message: 'We could not complete this request. Please try again.', canRetry: true, variant: 'error' },
    request_unconfirmed: { code: 'request_unconfirmed', message: 'Connection lost. Check your library for this request before sending it again.', canRetry: false, variant: 'warning' },
};
function errorText(value: unknown, seen = new Set<unknown>()): string {
    if (typeof value === 'string') return value.slice(0, 12000);
    if (!value || typeof value !== 'object' || seen.has(value)) return '';
    seen.add(value);
    const item = value as Record<string, any>;
    return [item.code, item.type, item.message, errorText(item.error, seen), errorText(item.response?.data, seen), errorText(item.cause, seen)].filter(part => typeof part === 'string').join(' ').slice(0, 12000);
}
export function generationError(value: unknown): GenerationError {
    const raw = errorText(value).trim();
    // Keep a sanitized public message stable through worker, polling, and client layers.
    const primaryMessage = value && typeof value === 'object' ? (value as { message?: unknown }).message : value;
    const previous = Object.values(errors).find(error => raw === error.message || primaryMessage === error.message);
    if (previous) return { ...previous };
    const lower = raw.toLowerCase();
    if (/\brefusal\b|content_filter|content[_ -]?policy|safety[_ -]?(?:filter|system|violation)|image_safety|prohibited_content|responsible[_ -]?ai|moderation[_ -]?(?:blocked|block|rejected)|blocked.{0,40}(?:safety|content)|(?:sexual|harmful|inappropriate) content|against (?:our|my) (?:guidelines|policy)|cannot assist with|(?:i can'?t|i cannot|i'?m (?:unable to|not able to)) (?:generate|create|help with).{0,60}(?:image|content|request)/.test(lower)) return { ...errors.content_restricted };
    if (/concurrent generation limit|current generation to complete|current generations? to finish/.test(lower)) return { ...errors.concurrent_limit };
    if (/subscription.{0,25}expired/.test(lower)) return { ...errors.subscription_expired };
    if (/not enough credits|insufficient credits|do not have enough credits/.test(lower)) return { ...errors.insufficient_credits };
    if (/^(unauthorized|unauthenticated|not authenticated)$/.test(lower)) return { ...errors.session_expired };
    // Provider quota/auth failures are service issues, not the customer's credit balance.
    if (/insufficient_quota|billing_hard_limit|invalid api key|api[_ ]key.{0,20}(?:invalid|not set|missing)|credentials|permission_denied/.test(lower)) return { ...errors.service_unavailable };
    if (/rate.?limit|too many requests|resource_exhausted/.test(lower)) return { ...errors.service_busy };
    if (/timed out|timeout|etimedout|deadline_exceeded/.test(lower)) return { ...errors.timeout };
    if (/invalid[_ ]image|unsupported[_ ]image|image_parse_error|image_upload_error|image.{0,40}(?:decode|decod|could not be read)|failed to (?:fetch|download) (?:face )?image|could not load one of/.test(lower)) return { ...errors.invalid_image };
    if (/image.{0,30}(?:too large|size limit)|image_too_large/.test(lower)) return { ...errors.image_too_large };
    if (/invalid aspect.?ratio|invalid model version|unsupported (?:size|aspect|model)/.test(lower)) return { ...errors.invalid_settings };
    // Preserve actionable, server-validated input and plan messages, including longer
    // lists of restricted features. Never echo arbitrary provider/stack/error payloads.
    if (raw.length <= 1500 && !/[{}<>]|\bat\s+\S+\.(?:[jt]s|tsx):|https?:\/\//i.test(raw) && /^(?:your .{0,80}(?:plan|limit|allow|photo|session changed)|you have used today|plan upgrade required|please (?:upload|choose|wait|remove|renew)|upload |choose |remove |each image |this image |use (?:up to|jpg|png)|wait for |leave one reference|refresh this page|sign in again|keep your topic|check your library|account not found|topic is required|enter |describe |provide |you can only upload|no image provided|source image |project not found|this request has already|the source image changed)/i.test(raw)) {
        return { code: 'request_invalid', message: raw, canRetry: false, variant: 'warning' };
    }
    if (/econnrefused|enotfound|fetch failed|network error|service unavailable|invalid api|internal server error/.test(lower)) return { ...errors.service_unavailable };
    return { ...errors.generation_failed };
}
export function humanizeError(raw: unknown): string { return generationError(raw).message; }
/** Inngest rethrows steps using message/cause; custom provider codes can be lost. */
export async function withGenerationError<T>(action: () => Promise<T>): Promise<T> {
    try { return await action(); }
    catch (error) { throw new Error(humanizeError(error), { cause: error }); }
}
/** A lost submission response is not proof that the server failed or refunded it. */
export function generationRequestError(error: unknown): GenerationError {
    const request = error as { isAxiosError?: boolean; response?: { data?: { message?: unknown; error?: unknown } } } | null;
    if (request?.isAxiosError && !request.response) return { ...errors.request_unconfirmed };
    return generationError(request?.response?.data?.message || request?.response?.data?.error || error);
}
/** Compatibility for existing worker callers; reporting errors never incurs provider usage. */
export async function humanizeErrorAsync(raw: unknown): Promise<string> { return humanizeError(raw); }
