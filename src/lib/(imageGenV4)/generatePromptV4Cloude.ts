import { downloadImageUrl, fetchDownloadImage } from '@/lib/safeImageDownload';
import { assertProviderResponseAllowed } from '@/lib/imageProviderErrors';
import { cleanVideoTitle } from "@/lib/thumbnailWorkspace";
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";

// ─── Types ─────────────────────────────────────────────────────────────────────

type IncludeFlag = "yes" | "no";

type StyleKey =
    | "auto" | "textFocused" | "reactionFace" | "redArrows"
    | "beforeAfter" | "neonGlow" | "darkContrast" | "numberedList"
    | "3DPop-Out" | "minimalistClean" | "animatedConcept" | "mrbeast";

export interface GeneratePromptInput {
    videoTitle: string;
    inputMode?: 'videoTitle' | 'prompt' | 'script' | 'videoLink';
    style: StyleKey | string;          // preset key OR MongoDB ObjectId
    styleDescription?: string;         // description from DB-backed style
    includeText: IncludeFlag;
    includePerson: IncludeFlag;
    textOnThumbnail?: string;
    faceImages?: string[];
    styleImages?: string[];      // creator's existing thumbnails — channel identity
    referenceImages?: string[];  // specific reference thumbnails — composition/layout
    customInstructions?: string;
    referenceSimilarity?: number; // 1–5
}

export interface GeneratePromptOutput {
    prompt: string;
    category: string[];
    videoTitle?: string;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const MODEL_CLAUDE = "claude-sonnet-4-6";
const MODEL_WEB_SEARCH = "gpt-4.1-mini";

const ALLOWED_CATEGORIES = [
    "gaming", "vlogs", "comedy", "fitness", "education",
    "travel", "sports", "science", "tutorials", "business",
    "finance", "documentary",
] as const;

const WEB_CONTEXT_WORD_LIMIT = 60;
const WEB_CONTEXT_MIN_LENGTH = 20;

const STYLE_MAP: Record<StyleKey, string> = {
    auto: "eye-catching with relevant visuals, popular thumbnail design",
    textFocused: "bold dominant text design with strong contrast",
    reactionFace: "close-up face with intense emotional expression",
    redArrows: "saturated arrows or circles pointing at key elements",
    beforeAfter: "side-by-side or split-frame transformation",
    neonGlow: "neon lighting effects, futuristic glow",
    darkContrast: "dark moody lighting with dramatic shadows",
    numberedList: "prominent number with clustered icons",
    "3DPop-Out": "3D elements breaking the frame",
    minimalistClean: "clean minimal composition, lots of negative space",
    animatedConcept: "implied motion, dynamic energy",
    mrbeast: "MrBeast style — bold, high energy, expressive",
};

export const REFERENCE_LEVEL_PROMPTS: Record<number, string> = {
    1: "Take very loose inspiration only — same energy and mood. Layout and colors are completely up to you.",
    2: "Use the reference for color palette and visual style. Layout can differ significantly.",
    3: "Mirror the general composition and color scheme. Should feel like the same channel.",
    4: "Closely follow the layout, color palette, text placement, and composition. New content, same structure.",

    // ── Level 5 — exact clone, face swap only ─────────────────────────────────
    5:
        "Recreate this thumbnail with pixel-perfect accuracy — identical layout, " +
        "colors, text style, composition, background, and all visual elements. " +
        "PERSON: If a face reference is provided, replace the person's facial identity " +
        "with the provided face while keeping their exact pose, body position, " +
        "clothing, and facial expression unchanged. The body and clothes are from " +
        "the reference; only the face identity changes. " +
        "TEXT: If new text is specified by the user, replace the text with that. " +
        "Otherwise reproduce the exact text from the reference thumbnail word for word, " +
        "same font style, same size, same placement, same color.",
};

// ─── System prompt ─────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are an expert YouTube thumbnail designer writing a brief for an image generation model.

Write a single short paragraph (40–80 words) describing what the thumbnail should look like. Focus on:
- WHAT is in the image (subject, key objects, expression, action)
- The MOOD or feeling (dramatic, exciting, mysterious, joyful)
- The general visual direction

Do NOT specify exact fonts, camera settings, or precise lighting setups.
The image model knows how to make professional thumbnails — tell it WHAT to make, not HOW.

When face images are provided: describe the person's appearance accurately.
When style images are provided: reflect the visual patterns you observe.
When reference images are provided: draw from that composition approach.

IMPORTANT: Return ONLY a JSON object. No markdown, no explanation.
Also suggest one accurate, compelling YouTube video title under 70 characters in the language of the user input. The videoTitle is metadata, separate from any text drawn on the thumbnail. Do not invent claims.
Schema: { "prompt": "thumbnail description here", "category": ["category1"], "videoTitle": "suggested video title" }
Allowed categories: ${JSON.stringify(ALLOWED_CATEGORIES)}`;

// ─── Clients ───────────────────────────────────────────────────────────────────

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const openai = new OpenAI();

// ─── Helpers ───────────────────────────────────────────────────────────────────

function stripMarkdown(text: string): string {
    return text
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/https?:\/\/\S+/g, "")
        .replace(/\*\*/g, "").replace(/\*/g, "")
        .replace(/^-\s+/gm, "")
        .replace(/\n{2,}/g, " ").replace(/\s{2,}/g, " ")
        .trim();
}

function sanitizeCategories(raw: unknown): string[] {
    if (!Array.isArray(raw)) return [];
    return raw
        .filter((c): c is string => typeof c === "string")
        .map((c) => c.toLowerCase().trim())
        .filter((c) => ALLOWED_CATEGORIES.includes(c as typeof ALLOWED_CATEGORIES[number]));
}

function repairJson(raw: string): string {
    return raw
        .replace(/"(\s*)>/g, '"$1:')
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/,(\s*[}\]])/g, "$1");
}

async function resolveImageForAnthropic(
    url: string
): Promise<{ base64: string; mediaType: "image/jpeg" | "image/png" | "image/webp" | "image/gif" } | null> {
    try {
        if (url.startsWith("data:")) {
            const [header, data] = url.split(",");
            const raw = header.replace("data:", "").replace(";base64", "");
            const mediaType = (["image/jpeg", "image/png", "image/webp", "image/gif"].includes(raw)
                ? raw : "image/jpeg") as "image/jpeg" | "image/png" | "image/webp" | "image/gif";
            return { base64: data, mediaType };
        }
        const { buffer, contentType } = await fetchDownloadImage(downloadImageUrl(url));
        const base64 = buffer.toString('base64');
        const mediaType = contentType as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';
        return { base64, mediaType };
    } catch (err) {
        console.warn(`Could not load image for Anthropic: ${url}`, err);
        throw new Error('Invalid image. Upload a JPG, PNG or WebP image and try again.');
    }
}

async function fetchWebContext(videoTitle: string): Promise<string> {
    try {
        const res = await openai.responses.create({
            model: MODEL_WEB_SEARCH,
            tools: [{ type: "web_search_preview", search_context_size: "low" }],
            input: `Search: "${videoTitle}". Return one short sentence (under ${WEB_CONTEXT_WORD_LIMIT} words, no markdown, no links) with key real-world details — specific people, places, objects, or events associated with this topic right now.`,
        });
        const cleaned = stripMarkdown(res.output_text?.trim() ?? "");
        return cleaned.length >= WEB_CONTEXT_MIN_LENGTH ? cleaned : "";
    } catch (err) {
        console.warn("Web search failed (non-fatal):", err);
        return "";
    }
}

// ─── Brief builder (for Claude) ───────────────────────────────────────────────

function buildBrief(input: GeneratePromptInput, webContext: string): string {
    const similarityLevel = Math.min(5, Math.max(1, Math.round(input.referenceSimilarity ?? 3)));
    const hasFace = (input.faceImages?.length ?? 0) > 0;
    const hasStyle = (input.styleImages?.length ?? 0) > 0;
    const hasReference = (input.referenceImages?.length ?? 0) > 0;

    const textOnThumb = input.textOnThumbnail?.trim();
    const textLine =
        input.includeText === "no" ? "No text in the thumbnail." :
            textOnThumb ? `Include this exact text: "${textOnThumb}"` :
                "Include brief catchy text if relevant.";

    const personLine =
        input.includePerson === "no" ? "No people in the thumbnail." :
            "Include a person if it fits the topic.";

    const lines: string[] = [];

    // Mode-specific opening line
    const mode = input.inputMode || 'videoTitle';
    switch (mode) {
        case 'prompt':
            lines.push(
                `Direct thumbnail instruction: "${input.videoTitle}"`,
                `This is a direct creative prompt — follow it precisely as the thumbnail concept.`
            );
            break;
        case 'script':
            lines.push(
                `Video script (extract the single most compelling, click-worthy visual concept for a thumbnail):`,
                `"""${input.videoTitle}"""`
            );
            break;
        case 'videoLink':
        case 'videoTitle':
        default:
            lines.push(`Video title: "${input.videoTitle}"`);
            break;
    }

    lines.push(
        // ── Style direction — visual elements ONLY, text excluded ──────────────
        `Visual style direction (describe scene elements only — ignore any text you see in the style description): ${input.styleDescription?.trim()
            ? input.styleDescription.trim()
            : (STYLE_MAP[input.style as StyleKey] ?? "creator's custom style — follow the style images provided")
        }`,
        personLine,
        textLine,
    );

    if (hasFace)
        lines.push("Face images provided — describe the person accurately and place them as the main subject.");
    if (hasStyle)
        lines.push("Channel style images provided — reflect their color palette, typography, and layout patterns.");
    if (hasReference)
        lines.push(`Reference thumbnail provided — ${REFERENCE_LEVEL_PROMPTS[similarityLevel]} Do not copy faces from it.`);
    if (input.customInstructions?.trim())
        lines.push(`Extra direction: ${input.customInstructions.trim()}`);
    if (webContext)
        lines.push(`Topic context: ${webContext}`);

    lines.push("\nWrite the thumbnail brief.");
    return lines.join("\n");
}

// ─── Response parser ───────────────────────────────────────────────────────────

function parseAnthropicResponse(message: Anthropic.Messages.Message): GeneratePromptOutput {
    assertProviderResponseAllowed(message);

    const textBlock = message.content.find((c) => c.type === "text");
    if (!textBlock || textBlock.type !== "text") throw new Error("No text response from Claude");
    try {
        const jsonMatch = textBlock.text.trim().match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("No JSON in response");
        let raw;
        try {
            raw = JSON.parse(jsonMatch[0]);
        } catch (e) {
            raw = JSON.parse(repairJson(jsonMatch[0]));
        }
        return {
            prompt: typeof raw.prompt === "string" ? raw.prompt : "",
            category: sanitizeCategories(raw.category),
            videoTitle: cleanVideoTitle(raw.videoTitle) || undefined,
        };
    } catch (err) {
        console.error("Failed to parse Claude response:", err, textBlock.text);
        throw new Error("Claude returned malformed data.");
    }
}

// ─── Vision path (when images are present) ────────────────────────────────────

type ResolvedImage = { base64: string; mediaType: "image/jpeg" | "image/png" | "image/webp" | "image/gif" };

async function generateWithVision(
    brief: string,
    resolvedFace: (ResolvedImage | null)[],
    resolvedStyle: (ResolvedImage | null)[],
    resolvedRef: (ResolvedImage | null)[]
): Promise<GeneratePromptOutput> {
    const blocks: Anthropic.Messages.ContentBlockParam[] = [];
    blocks.push({ type: "text", text: brief });

    let idx = 1;

    // Face images
    const validFace = resolvedFace.filter((img): img is ResolvedImage => img !== null);
    if (validFace.length > 0) {
        const end = idx + validFace.length - 1;
        const range = validFace.length === 1 ? `Image ${idx}` : `Images ${idx}–${end}`;
        blocks.push({ type: "text", text: `FACE REFERENCE (${range}): Photos of the person who should appear in the thumbnail. Describe their appearance and use them as the main subject.` });
        for (const img of validFace) {
            blocks.push({ type: "image", source: { type: "base64", media_type: img.mediaType, data: img.base64 } });
        }
        idx += validFace.length;
    }

    // Style images
    const validStyle = resolvedStyle.filter((img): img is ResolvedImage => img !== null);
    if (validStyle.length > 0) {
        const end = idx + validStyle.length - 1;
        const range = validStyle.length === 1 ? `Image ${idx}` : `Images ${idx}–${end}`;
        blocks.push({ type: "text", text: `CHANNEL STYLE (${range}): This creator's existing thumbnails. Observe their visual identity — colors, typography, layout. You may reference the facial expressions and emotions shown.` });
        for (const img of validStyle) {
            blocks.push({ type: "image", source: { type: "base64", media_type: img.mediaType, data: img.base64 } });
        }
        idx += validStyle.length;
    }

    // Reference images
    const validRef = resolvedRef.filter((img): img is ResolvedImage => img !== null);
    for (let i = 0; i < validRef.length; i++) {
        const label = validRef.length === 1
            ? `REFERENCE THUMBNAIL (Image ${idx})`
            : `REFERENCE THUMBNAIL ${i + 1}/${validRef.length} (Image ${idx})`;
        blocks.push({ type: "text", text: `${label}: Use for composition and layout inspiration only. You may draw on the facial expressions and emotional energy shown.` });
        blocks.push({ type: "image", source: { type: "base64", media_type: validRef[i].mediaType, data: validRef[i].base64 } });
        idx++;
    }

    const message = await anthropic.messages.create({
        model: MODEL_CLAUDE,
        max_tokens: 512,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: blocks }],
    });

    return parseAnthropicResponse(message);
}

// ─── Text-only path ────────────────────────────────────────────────────────────

async function generateWithText(brief: string): Promise<GeneratePromptOutput> {
    const message = await anthropic.messages.create({
        model: MODEL_CLAUDE,
        max_tokens: 512,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: brief }],
    });
    return parseAnthropicResponse(message);
}

// ─── Public API ────────────────────────────────────────────────────────────────

export async function generatePromptV4Cloude(rawInput: any): Promise<GeneratePromptOutput> {
    const input: GeneratePromptInput = rawInput?.data ? rawInput.data : rawInput;
    if (!input.videoTitle) throw new Error("videoTitle is required");

    const inputMode = input.inputMode || 'videoTitle';
    const faceImages = input.faceImages ?? [];
    const styleImages = input.styleImages ?? [];
    const referenceImages = input.referenceImages ?? [];
    const hasImages = faceImages.length > 0 || styleImages.length > 0 || referenceImages.length > 0;

    // Skip web context for prompt mode (user gave precise instructions)
    const [webContext, resolvedImages] = await Promise.all([
        inputMode === 'prompt' ? Promise.resolve('') : fetchWebContext(input.videoTitle),
        hasImages
            ? Promise.all([
                Promise.all(faceImages.map(resolveImageForAnthropic)),
                Promise.all(styleImages.map(resolveImageForAnthropic)),
                Promise.all(referenceImages.map(resolveImageForAnthropic)),
            ])
            : Promise.resolve(null),
    ]);

    const brief = buildBrief(input, webContext);


    // console.log("This is input to prompt ai: ", input)
    // console.log("This is web context sending to prompt ai: ", webContext)
    // console.log("This is prompt sending to image ai: ", brief)

    try {
        if (hasImages && resolvedImages) {
            const [resolvedFace, resolvedStyle, resolvedRef] = resolvedImages;
            return await generateWithVision(brief, resolvedFace, resolvedStyle, resolvedRef);
        }
        return await generateWithText(brief);
    } catch (err) {
        console.error("generatePromptV4Cloude failed:", err);
        throw err;
    }
}