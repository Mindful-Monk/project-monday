import OpenAI, { toFile } from "openai";
import axios from "axios";
import { REFERENCE_LEVEL_PROMPTS } from "./generatePromptV4_mini";

// ─── Types ─────────────────────────────────────────────────────────────────────

type AspectRatio = "16:9" | "9:16" | "1:1";
type Resolution = "1280x720" | "720x1280" | "1024x1024";
type IncludeFlag = "yes" | "no";

export interface GenerateImageInput {
    videoTitle: string;
    style?: string;                    // preset key OR MongoDB ObjectId (optional)
    styleDescription?: string;         // plain-text description from a DB-backed style
    includeText: IncludeFlag;
    includePerson: IncludeFlag;
    textOnThumbnail?: string;
    faceImages?: string[];
    styleImages?: string[];            // creator's thumbnails — channel identity
    referenceImages?: string[];        // specific reference thumbnails
    customInstructions?: string;
    aspectRatio: AspectRatio;
    referenceSimilarity?: number;      // 1–5
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const MODEL = "gpt-image-2";
const TIMEOUT = 15_000;
const MAX_FACE = 7;
const MAX_STYLE = 3;
const MAX_REFERENCE = 3;

const RESOLUTION_MAP: Record<AspectRatio, Resolution> = {
    "16:9": "1280x720",
    "9:16": "720x1280",
    "1:1": "1024x1024",
};


// ─── Client ────────────────────────────────────────────────────────────────────

const openai = new OpenAI();

// ─── Helpers ───────────────────────────────────────────────────────────────────

function sanitizePrompt(text: string): string {
    return text
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/\u00A0/g, " ")
        .replace(/\s+/g, " ")
        .normalize("NFKC")
        .trim();
}

function inferMimeType(url: string): { mime: string; ext: string } {
    const lower = url.toLowerCase().split("?")[0];
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return { mime: "image/jpeg", ext: "jpg" };
    if (lower.endsWith(".webp")) return { mime: "image/webp", ext: "webp" };
    if (lower.endsWith(".gif")) return { mime: "image/gif", ext: "gif" };
    return { mime: "image/png", ext: "png" };
}

async function downloadImage(
    url: string,
    index: number,
    label: string
): Promise<Awaited<ReturnType<typeof toFile>> | null> {
    // Base64 data URI
    if (url?.startsWith("data:")) {
        try {
            const [header, data] = url.split(",");
            const mime = header.replace("data:", "").replace(";base64", "") || "image/png";
            const ext = mime.split("/")[1]?.replace("jpeg", "jpg") ?? "png";
            const buf = Buffer.from(data, "base64");
            return await toFile(buf, `${label}-${index}.${ext}`, { type: mime });
        } catch (err) {
            console.warn(`Failed to parse base64 image ${label}-${index}:`, err);
            return null;
        }
    }

    if (!url?.startsWith("http")) {
        console.warn(`Skipping invalid URL for ${label}-${index}`);
        return null;
    }

    try {
        const { mime, ext } = inferMimeType(url);
        const res = await axios.get(url, { responseType: "stream", timeout: TIMEOUT });
        return await toFile(res.data, `${label}-${index}.${ext}`, { type: mime });
    } catch (err) {
        console.warn(`Failed to download ${label}-${index} (${url}):`, err);
        return null;
    }
}

async function resolveImages(
    urls: string[],
    max: number,
    label: string
): Promise<Awaited<ReturnType<typeof toFile>>[]> {
    const limited = urls.slice(0, max);
    const results = await Promise.all(limited.map((url, i) => downloadImage(url, i + 1, label)));
    return results.filter((f): f is NonNullable<typeof f> => f !== null);
}

// ─── Prompt builder ────────────────────────────────────────────────────────────

function buildImageRolesSection(
    faceCount: number,
    styleCount: number,
    refCount: number,
    refLevel: number
): string {
    if (faceCount + styleCount + refCount === 0) return "";

    const roles: string[] = [];
    let idx = 1;

    if (faceCount > 0) {
        const end = idx + faceCount - 1;
        const range = faceCount === 1 ? `Image ${idx}` : `Images ${idx}–${end}`;
        roles.push(
            `${range}: FACE REFERENCE\n` +
            `Photos of the creator. Use this person's exact face and likeness in the thumbnail. ` +
            `Ignore backgrounds and styling from these images. ` +
            `Do NOT use faces from any other image category.`
        );
        idx += faceCount;
    }

    if (styleCount > 0) {
        const end = idx + styleCount - 1;
        const range = styleCount === 1 ? `Image ${idx}` : `Images ${idx}–${end}`;
        roles.push(
            `${range}: CHANNEL STYLE\n` +
            `This creator's existing thumbnails. Learn their visual identity — ` +
            `color palette, typography style, layout patterns, overall aesthetic. ` +
            `Expressions and emotional energy from these images may inform ` +
            `the thumbnail's mood, but do NOT reproduce any person's `
        );
        idx += styleCount;
    }

    if (refCount > 0) {
        for (let i = 0; i < refCount; i++) {
            const label = refCount === 1
                ? `Image ${idx}: REFERENCE THUMBNAIL`
                : `Image ${idx}: REFERENCE THUMBNAIL ${i + 1}/${refCount}`;

            // Level 5 gets a stronger, more specific role description
            const roleDescription = refLevel === 5
                ? `This is the exact thumbnail to recreate. ` +
                `Copy everything precisely — layout, colors, background, text style, ` +
                `composition, clothing, pose, and expression. ` +
                `Only the face identity and text content may change as instructed. ` +
                `Expressions, body language, and clothing come from this image, not from the face reference.`
                : `Use for composition and layout inspiration. ` +
                `Expressions and emotional energy shown may inform the thumbnail's mood. ` +
                `Do NOT reproduce any person's actual identity or likeness from this image.`;

            roles.push(`${label}\n${roleDescription}`);
            idx++;
        }
    }

    return (
        "IMAGE ROLES — Read before generating:\n\n" +
        roles.map((r, i) => `${i + 1}. ${r}`).join("\n\n")
    );
}

function buildFinalPrompt(input: GenerateImageInput, scenePrompt: string): string {
    const faceCount = Math.min(input.faceImages?.length ?? 0, MAX_FACE);
    const styleCount = Math.min(input.styleImages?.length ?? 0, MAX_STYLE);
    const refCount = Math.min(input.referenceImages?.length ?? 0, MAX_REFERENCE);
    const refLevel = Math.min(5, Math.max(1, Math.round(input.referenceSimilarity ?? 3)));

    const hasStyle = styleCount > 0;

    // Position ranges for cross-referencing
    const faceEnd = faceCount;
    const styleEnd = faceEnd + styleCount;
    const refEnd = styleEnd + refCount;

    const faceRange = faceCount === 0 ? null : faceCount === 1 ? `Image 1` : `Images 1–${faceEnd}`;
    const styleRange = styleCount === 0 ? null : styleCount === 1 ? `Image ${faceEnd + 1}` : `Images ${faceEnd + 1}–${styleEnd}`;
    const refRange = refCount === 0 ? null : refCount === 1 ? `Image ${styleEnd + 1}` : `Images ${styleEnd + 1}–${refEnd}`;

    const sections: string[] = [];

    // 1. Priority order — first thing the model reads
    sections.push(
        "PRIORITY ORDER (follow when instructions conflict):\n" +
        "1. Face accuracy — exact likeness from face images\n" +
        "2. Channel style — visual identity from style images\n" +
        "3. Reference composition — layout/color from reference images\n" +
        "4. Style preset\n" +
        "5. Scene description"
    );

    // 2. Image roles
    const rolesSection = buildImageRolesSection(faceCount, styleCount, refCount, refLevel);
    if (rolesSection) sections.push(rolesSection);

    // 3. Goal + scene
    sections.push(
        "TASK:\n" +
        "Design a viral YouTube thumbnail. Make it eye-catching and click-worthy. " +
        "Use professional design instincts for typography, color, and composition.\n\n" +
        "SCENE:\n" +
        scenePrompt.trim()
    );

    // 4. Face instruction
    if (faceRange) {
        sections.push(
            `FACE (${faceRange}):\n` +
            `The person in ${faceRange} must appear prominently in the thumbnail. ` +
            `Reproduce their actual facial features accurately. ` +
            `Do not substitute or blend with any face from style or reference images.`
        );
    }

    // 5. Channel style instruction
    if (styleRange) {
        sections.push(
            `CHANNEL STYLE (${styleRange}):\n` +
            `Match this creator's established visual identity — ` +
            `colors, typography, layout structure, and overall feel. ` +
            `The thumbnail should look like it belongs to their channel.`
        );
    }

    // 6. Reference instruction
    if (refRange) {
        const blendNote = refCount > 1
            ? ` Blend inspiration from all ${refCount} references equally; if they conflict, prioritize the first.`
            : "";
        sections.push(
            `REFERENCE (${refRange}):\n` +
            REFERENCE_LEVEL_PROMPTS[refLevel] +
            blendNote
        );
    }

    // 7. Style
    if (input.styleDescription?.trim()) {
        sections.push(`VISUAL STYLE:\n${input.styleDescription.trim()}`);
    }

    // 8. Person
    const personLine =
        input.includePerson === "no"
            ? "No people in the thumbnail."
            : faceRange
                ? `Use the person from ${faceRange}.`
                : "Include a person if it fits the topic.";
    sections.push(`PERSON:\n${personLine}`);

    // 9. Text
    const textOnThumb = input.textOnThumbnail?.trim();
    const textLine =
        input.includeText === "no" ? "No text overlay on the thumbnail." :
            textOnThumb ? `Exact text to include: "${textOnThumb}"` :
                "Include 1–3 words of catchy text if relevant.";
    sections.push(`TEXT:\n${textLine}`);

    // 10. Custom instructions — highest override priority
    if (input.customInstructions?.trim()) {
        sections.push(
            `ADDITIONAL INSTRUCTIONS (override above if conflicting):\n` +
            input.customInstructions.trim()
        );
    }

    sections.push(`Neutral white balance, no yellow cast, accurate skin tones, no plastic skin, no CGI, no watermark, no plastic texture, no waxy skin, no glossy skin, no artificial lighting, no harsh lighting. neutral lighting, no yellow undertones, balanced color accuracy, bright whites, true blues, vibrant yet natural colors, no sepia effects, daylight tones, lifelike color palette`);


    return sections.join("\n\n---\n\n");
}

// ─── API call ──────────────────────────────────────────────────────────────────

async function callGptImage2(
    prompt: string,
    faceImages: string[],
    styleImages: string[],
    referenceImages: string[],
    size: Resolution
) {
    // Resolve all images in fixed order: face → style → reference
    const [faceFiles, styleFiles, refFiles] = await Promise.all([
        resolveImages(faceImages, MAX_FACE, "face"),
        resolveImages(styleImages, MAX_STYLE, "style"),
        resolveImages(referenceImages, MAX_REFERENCE, "ref"),
    ]);

    const allFiles = [...faceFiles, ...styleFiles, ...refFiles];

    if (allFiles.length === 0) {
        // Text-to-image path — no images provided.
        // gpt-image-2 does NOT accept response_format; it returns b64_json by default.
        // quality="low" is ~2-3x faster than "medium" with minimal visible difference.
        return openai.images.generate({
            model: MODEL,
            prompt,
            size: size as any,
            quality: "low" as any,
            n: 1,
        });
    }

    // Edit path — images provided
    return openai.images.edit({
        model: MODEL,
        prompt,
        image: allFiles as any,
        size: size as any,
        quality: "low" as any,
    });
}

// ─── Validation ────────────────────────────────────────────────────────────────

function validateInput(input: GenerateImageInput): void {
    if (!input.videoTitle?.trim()) throw new Error("videoTitle is required");
    if (!RESOLUTION_MAP[input.aspectRatio]) throw new Error(`Invalid aspectRatio: ${input.aspectRatio}`);
}

// ─── Public API ────────────────────────────────────────────────────────────────

export async function sendGptFaceV4_mini(
    rawInput: any,
    scenePrompt: string
): Promise<Buffer> {
    const input: GenerateImageInput = rawInput?.data ? rawInput.data : rawInput;
    validateInput(input);
    if (!scenePrompt?.trim()) throw new Error("scenePrompt is required");

    const size = RESOLUTION_MAP[input.aspectRatio];
    const faceImages = input.faceImages ?? [];
    const styleImages = input.styleImages ?? [];
    const referenceImages = input.referenceImages ?? [];

    const finalPrompt = sanitizePrompt(buildFinalPrompt(input, scenePrompt));
    // console.log("[sendGptFaceV4_mini] prompt:\n", finalPrompt);
    // console.log("[sendGptFaceV4] images →", {
    //     face: faceImages.length,
    //     style: styleImages.length,
    //     reference: referenceImages.length,
    // });
    // console.log("[sendGptFaceV4] styleDescription →", input.styleDescription ? `${input.styleDescription.slice(0, 80)}...` : "(none)");

    try {
        const result = await callGptImage2(
            finalPrompt,
            faceImages,
            styleImages,
            referenceImages,
            size
        );

        const base64 = result.data?.[0]?.b64_json;
        if (!base64) throw new Error("No image data returned from model");
        return Buffer.from(base64, "base64");
    } catch (err: any) {
        const detail = err.response?.data ?? err.message ?? err;
        console.error("[sendGptFaceV4] failed:", detail);
        throw new Error(
            `Image generation failed: ${typeof detail === "string" ? detail : JSON.stringify(detail)}`
        );
    }
}

export default sendGptFaceV4_mini;