/**
 * Translates raw technical/AI error messages into user-friendly language.
 *
 * Two-tier system:
 *   1. `humanizeError(raw)`  — synchronous, pattern-matched, always free & instant.
 *      Used as a client-side safety net and wherever async isn't available.
 *   2. `humanizeErrorAsync(raw)` — async, tries patterns first, then falls back to
 *      Gemini 2.0 Flash Lite (Vertex AI) for unknown errors.
 *      Responses are cached in-process so each unique error is only sent to the LLM once.
 *      Use in Inngest functions (server-side) before persisting to the Job document.
 */

import { GoogleGenAI } from "@google/genai";

// ---------------------------------------------------------------------------
// In-process cache  (survives across requests in the same Node.js process)
// ---------------------------------------------------------------------------
const llmCache = new Map<string, string>();

// ---------------------------------------------------------------------------
// Known-pattern matcher  (synchronous, O(1) per call)
// ---------------------------------------------------------------------------

function matchKnownPattern(raw: string): string | null {
    if (!raw) return "Something went wrong. Please try again.";

    const lower = raw.toLowerCase();

    // AI content refusal / safety blocks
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
        lower.includes("content policy") ||
        lower.includes("image_safety") ||
        lower.includes("usage guidelines") ||
        lower.includes("filtered out")
    ) {
        return "Your prompt was flagged by our AI safety filter. Please rephrase your request and try again.";
    }

    // JSON parsing errors
    if (
        lower.includes("could not parse json") ||
        lower.includes("unexpected token") ||
        lower.includes("is not valid json")
    ) {
        return "The AI couldn't process this request properly. Please try rephrasing your title.";
    }

    // Buffer / image generation failures
    if (lower.includes("invalid buffer") || lower.includes("received invalid buffer")) {
        return "Image generation produced an invalid result. Please try again with different settings.";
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
    if (
        lower.includes("econnrefused") ||
        lower.includes("enotfound") ||
        lower.includes("network error")
    ) {
        return "Network issue detected. Please check your connection and try again.";
    }

    // Image fetch errors
    if (lower.includes("failed to fetch image")) {
        return "Could not load one of the uploaded images. Please re-upload and try again.";
    }

    // Image size errors — already user-friendly
    if (lower.includes("must be less than") && lower.includes("mb")) {
        return raw;
    }

    // Face image limit — already user-friendly
    if (lower.includes("face") && lower.includes("maximum")) {
        return raw;
    }

    // Unknown pattern
    return null;
}

// ---------------------------------------------------------------------------
// Synchronous public API (client-safe)
// ---------------------------------------------------------------------------

/**
 * Translates raw technical/AI error messages into user-friendly language.
 * Synchronous — safe to call anywhere including client components.
 * Unknown errors return the raw message (or generic if >200 chars).
 */
export function humanizeError(raw: string): string {
    if (!raw) return "Something went wrong. Please try again.";
    const known = matchKnownPattern(raw);
    if (known !== null) return known;
    // Unknown — return raw (or generic if too long/technical)
    return raw.length > 200
        ? "Something went wrong during generation. Please try again."
        : raw;
}

// ---------------------------------------------------------------------------
// LLM fallback — Gemini 2.0 Flash Lite via Vertex AI
// ---------------------------------------------------------------------------

const SYSTEM_PROMPT = `You are a friendly error message translator for a web app that generates YouTube thumbnails.
Your job: turn raw technical error messages into ONE short, clear sentence (max 20 words) that helps a non-technical user understand what went wrong and what they can do about it.

Rules:
- Never mention brand names (Vertex AI, OpenRouter, Gemini, AWS, S3, etc.)
- Never use technical jargon
- Always suggest an action the user can take (e.g. "try again", "rephrase your prompt", "re-upload the image")
- If the error is about inappropriate content, say so gently
- Output ONLY the user-facing message, nothing else`;

async function callLLM(raw: string): Promise<string> {
    const client = new GoogleGenAI({
        vertexai: true,
        project: process.env.GOOGLE_CLOUD_PROJECT_ID,
        location: process.env.GOOGLE_CLOUD_LOCATION,
    });

    const response = await client.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: [
            {
                role: "user",
                parts: [{ text: `Error message: "${raw}"\n\nTranslate this into a user-friendly message.` }],
            },
        ],
        config: {
            systemInstruction: SYSTEM_PROMPT,
            temperature: 0.2,
            maxOutputTokens: 60,
        },
    });

    const text = response?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || "Something went wrong. Please try again.";
}

// ---------------------------------------------------------------------------
// Public async API
// ---------------------------------------------------------------------------

/**
 * Async version of humanizeError.
 * 1. Checks known patterns (instant, free).
 * 2. Checks the in-process cache.
 * 3. Calls Gemini 2.0 Flash Lite as a last resort, then caches the result.
 *
 * Falls back to a generic message if the LLM call fails.
 *
 * Use this in Inngest functions (server-side) before writing to the Job document.
 */
export async function humanizeErrorAsync(raw: string): Promise<string> {
    // console.log('This is raw error-------', raw)
    if (!raw) return "Something went wrong. Please try again.";


    // Tier 1 — known patterns (synchronous)
    const known = matchKnownPattern(raw);
    if (known !== null) return known;

    // Tier 2 — cache hit
    const cacheKey = raw.slice(0, 300); // limit key size
    if (llmCache.has(cacheKey)) {
        return llmCache.get(cacheKey)!;
    }

    // Tier 3 — LLM
    try {
        const result = await callLLM(raw);
        llmCache.set(cacheKey, result);
        return result;
    } catch (err) {
        console.warn("[humanizeErrorAsync] LLM fallback failed:", err);
        // Don't let a humanization failure break the job — return generic message
        return raw.length > 200
            ? "Something went wrong during generation. Please try again."
            : raw;
    }
}
