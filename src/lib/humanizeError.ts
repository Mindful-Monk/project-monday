/**
 * Translates raw technical/AI error messages into user-friendly language.
 * Used server-side (Inngest functions) before storing error on the Job doc,
 * and client-side (GenerationErrorDisplay) as a safety net.
 */

export function humanizeError(raw: string): string {
    if (!raw) return "Something went wrong. Please try again.";

    const lower = raw.toLowerCase();

    // AI content refusal (e.g. Claude, Gemini refusing to generate)
    if (
        lower.includes("i can't") ||
        lower.includes("i cannot") ||
        lower.includes("i'm not able") ||
        lower.includes("inappropriate") ||
        lower.includes("sexually explicit") ||
        lower.includes("not appropriate") ||
        lower.includes("harmful content") ||
        lower.includes("against my guidelines") ||
        lower.includes("violates") ||
        lower.includes("cannot assist") ||
        lower.includes("unable to generate") ||
        lower.includes("cannot generate") ||
        lower.includes("not able to create") ||
        lower.includes("safety filter") ||
        lower.includes("content policy")
    ) {
        return "Your prompt was flagged by our AI safety filter. Please rephrase your video title and try again.";
    }

    // JSON parsing errors (AI returned text instead of expected JSON)
    if (lower.includes("could not parse json") || lower.includes("unexpected token") || lower.includes("is not valid json")) {
        return "The AI couldn't process this request properly. Please try rephrasing your title.";
    }

    // Buffer/image generation failures
    if (lower.includes("invalid buffer") || lower.includes("received invalid buffer")) {
        return "Image generation produced an invalid result. Please try again with different settings.";
    }

    // Service unavailability
    if (lower.includes("vertex ai failed") && lower.includes("fallback failed")) {
        return "Our image generation service is temporarily unavailable. Please try again in a moment.";
    }
    if (lower.includes("openrouter") && lower.includes("failed")) {
        return "Our image generation service is temporarily busy. Please try again in a moment.";
    }

    // Rate limiting
    if (lower.includes("rate limit") || lower.includes("too many requests")) {
        return "Service is busy right now. Please wait a minute and try again.";
    }

    // Timeout
    if (lower.includes("timed out") || lower.includes("timeout")) {
        return "The request took too long to process. Please try again.";
    }

    // Network errors
    if (lower.includes("econnrefused") || lower.includes("enotfound") || lower.includes("network error")) {
        return "Network issue detected. Please check your connection and try again.";
    }

    // Image fetch errors
    if (lower.includes("failed to fetch image")) {
        return "Could not load one of the uploaded images. Please re-upload and try again.";
    }

    // Image size errors
    if (lower.includes("must be less than") && lower.includes("mb")) {
        return raw; // Keep size limit messages as-is since they're already user-friendly
    }

    // Face image limit messages
    if (lower.includes("face") && lower.includes("maximum")) {
        return raw; // Already user-friendly
    }

    // Generic long technical messages — truncate
    if (raw.length > 200) {
        return "Something went wrong during generation. Please try again.";
    }

    return raw;
}
