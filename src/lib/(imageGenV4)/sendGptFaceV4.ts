import OpenAI, { toFile } from "openai";
import axios from "axios";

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
    faceImages?: string[];
    customInstructions?: string;
    aspectRatio: AspectRatio;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const MODEL = "gpt-image-2";
const IMAGE_DOWNLOAD_TIMEOUT_MS = 15_000;
const MAX_FACE_IMAGES = 5;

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
            : "Include the person if it fits the topic.";

    const textOnThumb = input.textOnThumbnail?.trim();
    const textLine =
        input.includeText === "no"
            ? "No text in the thumbnail."
            : textOnThumb
                ? `Have this exact text on thumbnail: "${textOnThumb}"`
                : "Include 1-3 words catchy text if relevant.";

    const hasFaceImages = (input.faceImages?.length ?? 0) > 0;
    const faceLine = hasFaceImages
        ? "The provided reference face should be the subject. Place them naturally in the scene."
        : "";

    const customLine = input.customInstructions?.trim() ?? "";


    const GOAL_FRAMING =
        `Design a viral YouTube thumbnail. Make it eye-catching and click-worthy. Use professional design instincts for typography, color, and composition.`;

    //write here instruction from the user
    const UserInstructions = `
${personLine}.
${textLine}${faceLine ? `\n${faceLine}` : ""} ${customLine ? `\n ${customLine}` : ""
        }`;


    return `${GOAL_FRAMING}\n\n${scenePrompt.trim()}\n\n${UserInstructions}`;
}

function inferMimeType(url: string): { mime: string; ext: string } {
    const lower = url.toLowerCase().split("?")[0];
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
        return { mime: "image/jpeg", ext: "jpg" };
    }
    if (lower.endsWith(".webp")) return { mime: "image/webp", ext: "webp" };
    if (lower.endsWith(".gif")) return { mime: "image/gif", ext: "gif" };
    return { mime: "image/png", ext: "png" };
}

async function downloadImage(
    url: string,
    index: number
): Promise<Awaited<ReturnType<typeof toFile>> | null> {
    if (!url?.startsWith("http")) {
        console.warn(`Skipping invalid image URL at index ${index}`);
        return null;
    }

    try {
        const { mime, ext } = inferMimeType(url);
        const response = await axios.get(url, {
            responseType: "stream",
            timeout: IMAGE_DOWNLOAD_TIMEOUT_MS,
        });
        return await toFile(response.data, `face-${index}.${ext}`, { type: mime });
    } catch (err) {
        console.warn(`Failed to download image ${index} (${url}):`, err);
        return null;
    }
}

async function prepareFaceImages(urls: string[]) {
    const limited = urls.slice(0, MAX_FACE_IMAGES);
    const results = await Promise.all(limited.map(downloadImage));
    return results.filter((img): img is NonNullable<typeof img> => img !== null);
}

function validateInput(input: GenerateImageInput): void {
    if (!input.videoTitle?.trim()) {
        throw new Error("videoTitle is required");
    }
    if (!RESOLUTION_MAP[input.aspectRatio]) {
        throw new Error(`Invalid aspectRatio: ${input.aspectRatio}`);
    }
}

// ─── Generation paths ──────────────────────────────────────────────────────────

async function generateWithReference(
    prompt: string,
    faceImageUrls: string[],
    size: Resolution
) {
    const referenceFiles = await prepareFaceImages(faceImageUrls);

    if (referenceFiles.length === 0) {
        console.warn(
            "All face image downloads failed;"
        );
    }

    // console.log("Generating image with final prompt:", prompt);

    return openai.images.edit({
        model: MODEL,
        prompt,
        image: referenceFiles as any,
        size: size as any,
        quality: "medium" as any,
    });
}

// ─── Public API ────────────────────────────────────────────────────────────────

export async function sendGptFaceV4(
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

    const faceImageUrls = input.faceImages ?? [];

    try {
        const result = await generateWithReference(finalPrompt, faceImageUrls, size)

        const base64 = result.data?.[0]?.b64_json;
        if (!base64) {
            throw new Error("No image data returned from model");
        }

        return Buffer.from(base64, "base64");
    } catch (error: any) {
        const detail = error.response?.data ?? error.message ?? error;
        console.error("sendGptImageV4 failed:", detail);
        throw new Error(
            `Image generation failed: ${typeof detail === "string" ? detail : JSON.stringify(detail)
            }`
        );
    }
}

export default sendGptFaceV4;