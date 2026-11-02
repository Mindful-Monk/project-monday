import { generationError } from './humanizeError';

/** Preserve explicit provider refusals instead of turning them into parsing/no-image errors. */
export function assertProviderResponseAllowed(value: unknown): void {
    if (!value || typeof value !== 'object') return;
    const response = value as Record<string, any>;
    const blocked = new Set(['SAFETY', 'IMAGE_SAFETY', 'PROHIBITED_CONTENT', 'IMAGE_PROHIBITED_CONTENT', 'BLOCKLIST', 'RECITATION', 'CONTENT_FILTER', 'REFUSAL']);
    const reason = response.promptFeedback?.blockReason;
    const reasons = [reason, response.stop_reason, ...(response.candidates || []).map((candidate: any) => candidate.finishReason), ...(response.choices || []).map((choice: any) => choice.finish_reason)];
    const refusal = response.choices?.some((choice: any) => choice.message?.refusal);
    const text = [response.error, ...(response.candidates || []).flatMap((candidate: any) => (candidate.content?.parts || []).map((part: any) => part.text)), ...(Array.isArray(response.content) ? response.content : []).map((part: any) => part.text), ...(response.choices || []).map((choice: any) => choice.message?.content)];
    const refusedText = text.some(item => typeof item === 'string' && /^(?:sorry[, .]*|i (?:can'?t|cannot|am unable)|i'm (?:unable|not able)|this request (?:was|is) blocked)/i.test(item.trim()) && generationError(item).code === 'content_restricted');
    if (refusal || reasons.some(item => typeof item === 'string' && blocked.has(item.toUpperCase())) || generationError(response.error).code === 'content_restricted' || refusedText) {
        throw Object.assign(new Error('This request was blocked by the image safety filter. Change your prompt or reference images, then try again.'), { code: 'content_policy_violation' });
    }
}
