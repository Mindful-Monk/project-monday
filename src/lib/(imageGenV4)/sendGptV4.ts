import OpenAI from "openai";

// ─── Types ─────────────────────────────────────────────────────────────────────

type AspectRatio = "16:9" | "9:16" | "1:1";
type Resolution = "1280x720" | "720x1280" | "1024x1024";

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

export interface GenerateImageInput {
    videoTitle: string;
    style: StyleKey;
    includeText: IncludeFlag;
    includePerson: IncludeFlag;
    textOnThumbnail?: string;
    customInstructions?: string;
    aspectRatio: AspectRatio;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const MODEL = "gpt-image-2";

const RESOLUTION_MAP: Record<AspectRatio, Resolution> = {
    "16:9": "1280x720",
    "9:16": "720x1280",
    "1:1": "1024x1024",
};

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

// ─── OpenAI Client ─────────────────────────────────────────────────────────────

const openai = new OpenAI();

// ─── Helpers ───────────────────────────────────────────────────────────────────

function sanitizePrompt(prompt: string): string {
    return prompt
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/\u00A0/g, " ")
        .replace(/\s+/g, " ")
        .normalize("NFKC")
        .trim();
}

function buildFinalPrompt(input: GenerateImageInput, scenePrompt: string): string {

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
                ? `Have this exact text on thumbnail: "${textOnThumb}"`
                : "Only have at max 1-3 catchy words main text in the entire thumbnail (and that too only if relevant).";

    const customLine = input.customInstructions?.trim() ?? "";

    const GOAL_FRAMING =
        `Design a viral YouTube thumbnail. Make it eye-catching and click-worthy. Use professional design instincts for typography, color, and composition. `;

    const UserInstructions = `
${personLine}.
${textLine}${customLine ? `\n ${customLine}` : ""}`;

    return `${GOAL_FRAMING}\n\n${scenePrompt.trim()}\n\n${UserInstructions}`;
}

function validateInput(input: GenerateImageInput): void {
    if (!input.videoTitle?.trim()) {
        throw new Error("videoTitle is required");
    }
    if (!RESOLUTION_MAP[input.aspectRatio]) {
        throw new Error(`Invalid aspectRatio: ${input.aspectRatio}`);
    }
}

// ─── Generation path ───────────────────────────────────────────────────────────

async function generateFromText(prompt: string, size: Resolution) {

    return openai.images.generate({
        model: MODEL,
        prompt,
        size: size as any,
        quality: "medium" as any,
        moderation: "low" as any,
    });
}

// ─── Public API ────────────────────────────────────────────────────────────────

export async function sendGptV4(
    rawInput: any,
    scenePrompt: string
): Promise<Buffer> {
    const input: GenerateImageInput = rawInput?.data ? rawInput.data : rawInput;
    validateInput(input);

    if (!scenePrompt?.trim()) {
        throw new Error("scenePrompt is required");
    }

    const size = RESOLUTION_MAP[input.aspectRatio];
    const finalPrompt = sanitizePrompt(buildFinalPrompt(input, scenePrompt));

    // console.log("Final prompt:", finalPrompt);

    try {
        const result = await generateFromText(finalPrompt, size);

        const base64 = result.data?.[0]?.b64_json;
        if (!base64) {
            throw new Error("No image data returned from model");
        }

        return Buffer.from(base64, "base64");
    } catch (error: any) {
        const detail = error.response?.data ?? error.message ?? error;
        console.error("sendGptV4 failed:", detail);
        throw new Error(
            `Image generation failed: ${typeof detail === "string" ? detail : JSON.stringify(detail)
            }`
        );
    }
}

export default sendGptV4;