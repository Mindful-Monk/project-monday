import { assertProviderResponseAllowed } from '@/lib/imageProviderErrors';
import { cleanVideoTitle } from "@/lib/thumbnailWorkspace";
import axios from "axios";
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

const MODEL_CLAUDE = "deepseek/deepseek-v4-flash";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const ALLOWED_CATEGORIES = [
    "gaming", "vlogs", "comedy", "fitness", "education",
    "travel", "sports", "science", "tutorials", "business",
    "finance", "documentary",
] as const;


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



// ─── Brief builder (for Claude) ───────────────────────────────────────────────

function buildBrief(input: GeneratePromptInput): string {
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
        lines.push("Face reference images are uploaded — place the person's face as the main subject of the scene.");
    if (hasStyle)
        lines.push("Channel style reference images are uploaded — design the thumbnail to match their general visual style, color scheme, and layout.");
    if (hasReference)
        lines.push(`A reference thumbnail is uploaded — ${REFERENCE_LEVEL_PROMPTS[similarityLevel]} Do not copy or describe the face from it.`);
    if (input.customInstructions?.trim())
        lines.push(`Extra direction: ${input.customInstructions.trim()}`);
    lines.push("\nWrite the thumbnail brief.");
    return lines.join("\n");
}

// ─── Response parser ───────────────────────────────────────────────────────────

function parseOpenRouterResponse(content: string): GeneratePromptOutput {
    if (!content) throw new Error("No text response from Claude via OpenRouter");
    try {
        const jsonMatch = content.trim().match(/\{[\s\S]*\}/);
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
        console.error("Failed to parse OpenRouter response:", err, content);
        throw new Error("Claude via OpenRouter returned malformed data.");
    }
}

// ─── Text-only path ────────────────────────────────────────────────────────────

async function generateWithText(brief: string): Promise<GeneratePromptOutput> {
    const response = await axios.post(OPENROUTER_URL, {
        model: MODEL_CLAUDE,
        messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: brief }
        ],
        response_format: { type: "json_object" }
    }, {
        headers: {
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json"
        }
    });

    assertProviderResponseAllowed(response.data);

    if (response.data.error) {
        throw new Error(`OpenRouter API error: ${response.data.error.message || JSON.stringify(response.data.error)}`);
    }

    if (!response.data.choices || response.data.choices.length === 0) {
        throw new Error("No choices returned from OpenRouter API");
    }

    return parseOpenRouterResponse(response.data.choices[0].message.content);
}

// ─── Public API ────────────────────────────────────────────────────────────────

export async function generatePromptV4_mini(rawInput: any): Promise<GeneratePromptOutput> {
    const input: GeneratePromptInput = rawInput?.data ? rawInput.data : rawInput;
    if (!input.videoTitle) throw new Error("videoTitle is required");

    const brief = buildBrief(input);

    // console.log("This is input to prompt v4_mini ai: ", input);
    // console.log("This is prompt sending to image ai: ", brief);

    try {
        // Always use text-only path because deepseek does not accept vision inputs.
        // Downstream image generators (e.g. sendGptFaceV4_mini) will use the actual images.
        return await generateWithText(brief);
    } catch (err) {
        console.error("generatePromptV4_mini failed:", err);
        throw err;
    }
}