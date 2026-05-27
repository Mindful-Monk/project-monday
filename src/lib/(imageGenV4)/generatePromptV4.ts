import OpenAI from "openai";
import { z } from "zod";
import { zodTextFormat } from "openai/helpers/zod";

// ─── Types ─────────────────────────────────────────────────────────────────────

type IncludeFlag = "yes" | "no";

type StyleKey =
    | "auto"
    | "textFocused"
    | "reactionFace"
    | "redArrows"
    | "beforeAfter"
    | "neonGlow"
    | "darkContrast"
    | "numberedList"
    | "3DPop-Out"
    | "minimalistClean"
    | "animatedConcept"
    | "mrbeast";

export interface GeneratePromptInput {
    videoTitle: string;
    inputMode?: 'videoTitle' | 'prompt' | 'script' | 'videoLink';
    style: StyleKey;
    includeText: IncludeFlag;
    includePerson: IncludeFlag;
    textOnThumbnail?: string;
    faceImages?: string[];
    customInstructions?: string;
}

export interface GeneratePromptOutput {
    prompt: string;
    category: string[];
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const MODEL_VISION = "gpt-5.4";
const MODEL_TEXT = "gpt-5.4";
const MODEL_WEB_SEARCH = "gpt-4.1-mini";

const ALLOWED_CATEGORIES = [
    "gaming",
    "vlogs",
    "comedy",
    "fitness",
    "education",
    "travel",
    "sports",
    "science",
    "tutorials",
    "business",
    "finance",
    "documentary",
] as const;

const WEB_CONTEXT_WORD_LIMIT = 60;
const WEB_CONTEXT_MIN_LENGTH = 20;

/**
 * Style hints — kept short and directional.
 *
 * The image model knows what these styles look like. We just point it
 * in the right direction and let it make the execution decisions.
 */
const STYLE_MAP: Record<StyleKey, string> = {
    auto: " ",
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
    mrbeast: "MrBeast style thumbnail — bold, high energy, expressive",
};

// ─── System Prompts ────────────────────────────────────────────────────────────

/**
 * System prompt for the rewriter.
 *
 * Key principle: give gpt-image-2 a clear subject, mood, and goal — then trust
 * it to make design decisions (typography, exact colors, lighting setup).
 * Over-specifying fights the model's training instead of using it.
 */
const SYSTEM_PROMPT = `You are writing a brief for an image generation model that will create a YouTube thumbnail.

Write a single short paragraph (40-80 words) describing the thumbnail. Focus on:
- WHAT is in the image (subject, key objects, expression, action)
- The MOOD or feeling (dramatic, exciting, mysterious, joyful, etc.)
- The general visual direction (style cue)

Do NOT specify:
- Exact fonts, font weights, or text rendering details
- Specific camera/lens settings unless genuinely needed
- Lighting setups beyond a general mood
- Exact colors beyond a general palette direction

The image model already knows how to make professional thumbnails. Your job is to tell it WHAT to make, not HOW to make it. Trust the model's design instincts.

Write naturally. Describe the scene as if telling someone what they will see when they look at the thumbnail. Then return 1-3 categories from this list: ${JSON.stringify(
    ALLOWED_CATEGORIES
)}.`;

// ─── Schemas ───────────────────────────────────────────────────────────────────

const outputFormat = z.object({
    prompt: z.string(),
    category: z.array(z.string()),
});

// ─── OpenAI Client ─────────────────────────────────────────────────────────────

const openai = new OpenAI();

// ─── Helpers ───────────────────────────────────────────────────────────────────

function stripMarkdown(text: string): string {
    return text
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/https?:\/\/\S+/g, "")
        .replace(/\*\*/g, "")
        .replace(/\*/g, "")
        .replace(/^-\s+/gm, "")
        .replace(/\n{2,}/g, " ")
        .replace(/\s{2,}/g, " ")
        .trim();
}

function sanitizeCategories(raw: unknown): string[] {
    if (!Array.isArray(raw)) return [];
    return raw
        .filter((c): c is string => typeof c === "string")
        .map((c) => c.toLowerCase().trim())
        .filter((c) =>
            ALLOWED_CATEGORIES.includes(c as typeof ALLOWED_CATEGORIES[number])
        );
}

/**
 * Fetch quick visual/contextual signals about the topic.
 * Kept short so it adds flavor without dominating the prompt.
 */
async function fetchWebContext(videoTitle: string): Promise<string> {
    try {
        const response = await openai.responses.create({
            model: MODEL_WEB_SEARCH,
            tools: [{ type: "web_search_preview", search_context_size: "low" }],
            input: `Search for: "${videoTitle}".

Return a single short sentence (under ${WEB_CONTEXT_WORD_LIMIT} words, no markdown, no links) with the key real-world details that would make a thumbnail feel relevant and timely — specific people, places, objects, or recent events associated with this topic right now.`,
        });

        const cleaned = stripMarkdown(response.output_text?.trim() ?? "");
        return cleaned.length >= WEB_CONTEXT_MIN_LENGTH ? cleaned : "";
    } catch (err) {
        console.warn("Web search context failed (non-fatal):", err);
        return "";
    }
}

/**
 * Build the brief for the rewriter.
 *
 * Restraint principle: tell the rewriter WHAT we want, give it context,
 * and let it (plus the downstream image model) decide the visual specifics.
 */
function buildBrief(input: GeneratePromptInput, webContext: string): string {
    const styleHint = STYLE_MAP[input.style];

    const personLine =
        input.includePerson === "no"
            ? "No people in the thumbnail."
            : "Include a person if it fits the topic.";

    const textOnThumb = input.textOnThumbnail?.trim();
    const textLine =
        input.includeText === "no"
            ? "No text on the thumbnail."
            : textOnThumb
                ? `Include this text prominently: "${textOnThumb}".`
                : "Add a short bold text overlay only if it adds impact.";

    const hasFaceImages = (input.faceImages?.length ?? 0) > 0;
    const faceLine = hasFaceImages
        ? "The provided reference face should be the subject. Place them naturally in the scene."
        : "";

    const customLine = input.customInstructions?.trim() ?? "";

    const contextLine = webContext
        ? `\nContext about the topic: ${webContext}`
        : "";

    // Mode-specific opening line
    const mode = input.inputMode || 'videoTitle';
    let titleLine: string;
    switch (mode) {
        case 'prompt':
            titleLine = `Direct thumbnail instruction: "${input.videoTitle}"\nThis is a direct creative prompt — follow it precisely.`;
            break;
        case 'script':
            titleLine = `Video script (extract the most click-worthy visual concept for a thumbnail):\n"""${input.videoTitle}"""`;
            break;
        case 'videoLink':
        case 'videoTitle':
        default:
            titleLine = `Video title: "${input.videoTitle}"`;
            break;
    }

    return `${titleLine}
Style direction: ${styleHint}
${personLine}
${textLine}${faceLine ? `\n${faceLine}` : ""}${customLine ? `\nExtra direction: ${customLine}` : ""
        }${contextLine}

Write the thumbnail brief.`;
}

// ─── Generation paths ──────────────────────────────────────────────────────────

async function generateWithVision(
    brief: string,
    faceImages: string[]
): Promise<GeneratePromptOutput> {
    const messageContent: Array<
        | { type: "text"; text: string }
        | { type: "image_url"; image_url: { url: string; detail: "high" } }
    > = [
            {
                type: "text",
                text: `${brief}\n\nReturn JSON: { "prompt": string, "category": string[] }`,
            },
            ...faceImages.map((url) => ({
                type: "image_url" as const,
                image_url: { url, detail: "high" as const },
            })),
        ];

    const response = await openai.chat.completions.create({
        model: MODEL_VISION,
        messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: messageContent as any },
        ],
        response_format: { type: "json_object" },
    });

    const raw = JSON.parse(response.choices[0]?.message?.content ?? "{}");
    return {
        prompt: typeof raw.prompt === "string" ? raw.prompt : "",
        category: sanitizeCategories(raw.category),
    };
}

async function generateWithText(brief: string): Promise<GeneratePromptOutput> {
    const response = await openai.responses.create({
        model: MODEL_TEXT,
        input: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: brief },
        ],
        text: { format: zodTextFormat(outputFormat, "event") },
    });

    const raw = JSON.parse(response.output_text);
    return {
        prompt: typeof raw.prompt === "string" ? raw.prompt : "",
        category: sanitizeCategories(raw.category),
    };
}

// ─── Public API ────────────────────────────────────────────────────────────────

export async function generatePromptV4(
    rawInput: any
): Promise<GeneratePromptOutput> {
    const input: GeneratePromptInput = rawInput?.data ? rawInput.data : rawInput;
    if (!input.videoTitle?.trim()) {
        throw new Error("videoTitle is required");
    }
    if (!STYLE_MAP[input.style]) {
        throw new Error(`Invalid style: ${input.style}`);
    }

    const webContext = (input.inputMode === 'prompt') ? '' : await fetchWebContext(input.videoTitle);
    const brief = buildBrief(input, webContext);

    const hasFaceImages = (input.faceImages?.length ?? 0) > 0;

    try {
        return hasFaceImages
            ? await generateWithVision(brief, input.faceImages!)
            : await generateWithText(brief);
    } catch (error) {
        console.error("generatePromptV4 failed:", error);
        throw error;
    }
}