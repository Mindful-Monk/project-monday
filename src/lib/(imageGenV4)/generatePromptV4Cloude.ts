import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";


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

const MODEL_CLAUDE = "claude-sonnet-4-6";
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
    mrbeast: "MrBeast style thumbnail — bold, high energy, expressive",
};

// ─── System Prompts ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are an expert thumbnail designer. You are writing a brief for an image generation model that will create a YouTube thumbnail.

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
)}.

IMPORTANT: You MUST return ONLY a JSON object. No markdown, no explanation.
Schema:
{
  "prompt": "your thumbnail description here",
  "category": ["category1", "category2"]
}`;

// ─── Anthropic Client ──────────────────────────────────────────────────────────

const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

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

function repairJson(raw: string): string {
    return raw
        .replace(/"(\s*)>/g, '"$1:')
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/,(\s*[}\]])/g, '$1');
}

/**
 * Fetch an image URL and convert it to base64 for Anthropic.
 */
async function fetchImageAsBase64(url: string): Promise<{ base64: string; mediaType: "image/jpeg" | "image/png" | "image/webp" | "image/gif" } | null> {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);

        const arrayBuffer = await response.arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString("base64");

        const contentType = response.headers.get("content-type") || "image/jpeg";
        let mediaType: "image/jpeg" | "image/png" | "image/webp" | "image/gif" = "image/jpeg";
        if (contentType.includes("png")) mediaType = "image/png";
        else if (contentType.includes("webp")) mediaType = "image/webp";
        else if (contentType.includes("gif")) mediaType = "image/gif";

        return { base64, mediaType };
    } catch (error) {
        console.warn(`Could not load image ${url} for Anthropic:`, error);
        return null;
    }
}

/**
 * Fetch quick visual/contextual signals about the topic using Claude's knowledge.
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
            ? "No text in the thumbnail."
            : textOnThumb
                ? `Include this exact text: "${textOnThumb}"`
                : "Include brief catchy text if relevant.";

    const hasFaceImages = (input.faceImages?.length ?? 0) > 0;
    const faceLine = hasFaceImages
        ? "The provided reference face should be the subject. Place them naturally in the scene."
        : "";

    const customLine = input.customInstructions?.trim() ?? "";
    const contextLine = webContext ? `\nContext about the topic: ${webContext}` : "";

    return `Video title: "${input.videoTitle}"
Style direction: ${styleHint}
${personLine}
${textLine}${faceLine ? `\n${faceLine}` : ""}${customLine ? `\nExtra direction: ${customLine}` : ""
        }${contextLine}

Write the thumbnail brief.`;
}

// ─── Generation paths ──────────────────────────────────────────────────────────

async function parseAnthropicJsonResponse(message: Anthropic.Messages.Message): Promise<GeneratePromptOutput> {
    const textContent = message.content.find((c) => c.type === "text");
    if (!textContent || textContent.type !== "text") {
        throw new Error("No text response from AI");
    }

    try {
        const responseText = textContent.text.trim();
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("No JSON object found in response");

        const repaired = repairJson(jsonMatch[0]);
        const raw = JSON.parse(repaired);

        return {
            prompt: typeof raw.prompt === "string" ? raw.prompt : "",
            category: sanitizeCategories(raw.category),
        };
    } catch (parseError) {
        console.error("Failed to parse AI JSON response:", parseError, textContent.text);
        throw new Error("AI returned malformed data format.");
    }
}

async function generateWithVision(
    brief: string,
    faceImages: string[]
): Promise<GeneratePromptOutput> {
    const imageBlocks: Anthropic.Messages.ImageBlockParam[] = [];
    for (const url of faceImages) {
        const imgData = await fetchImageAsBase64(url);
        if (imgData) {
            imageBlocks.push({
                type: "image",
                source: {
                    type: "base64",
                    media_type: imgData.mediaType,
                    data: imgData.base64
                }
            });
        }
    }

    const message = await client.messages.create({
        model: MODEL_CLAUDE,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
            {
                role: "user",
                content: [
                    { type: "text", text: brief },
                    ...imageBlocks
                ]
            }
        ]
    });

    return parseAnthropicJsonResponse(message);
}

async function generateWithText(brief: string): Promise<GeneratePromptOutput> {
    const message = await client.messages.create({
        model: MODEL_CLAUDE,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
            { role: "user", content: brief }
        ]
    });

    return parseAnthropicJsonResponse(message);
}

// ─── Public API ────────────────────────────────────────────────────────────────

export async function generatePromptV4Cloude(
    rawInput: any
): Promise<GeneratePromptOutput> {
    const input: GeneratePromptInput = rawInput?.data ? rawInput.data : rawInput;
    if (!input.videoTitle?.trim()) {
        throw new Error("videoTitle is required");
    }
    if (!STYLE_MAP[input.style]) {
        throw new Error(`Invalid style: ${input.style}`);
    }

    // console.log("we are using claude api to generate prompt --------------------------------")

    const [webContext] = await Promise.all([
        fetchWebContext(input.videoTitle), // capped at 4s
        // image fetching happens inside generateWithVision in parallel too
    ]);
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