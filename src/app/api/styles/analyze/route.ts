import { assertProviderResponseAllowed } from '@/lib/imageProviderErrors';
import { generationError } from '@/lib/humanizeError';
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../../auth/[...nextauth]/options";
import Anthropic from "@anthropic-ai/sdk";
import dbConnect from "@/dbConnect/dbConnect";
import User from "@/models/user.model";
import Style from "@/models/style.model";
import mongoose from "mongoose";
import { ownedUploadUrls } from '@/lib/uploadService';
import { ProjectError } from '@/lib/projectService';

/** Style limit per subscription plan */
const PLAN_STYLE_LIMITS: Record<string, number> = {
    Free: 1,
    Basic: 1,
    Plus: 3,
    Pro: 6,
};

/** Credits required to create a style — must match /api/styles/route.ts */
const STYLE_CREDIT_COST = 5;


const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are a visual brand analyst specializing in YouTube thumbnail design.
You will receive 3 thumbnail images from a single creator.
Your job is to analyze them as a cohesive body of work and write a concise style description that an AI image model can use to recreate this creator's visual style with ANY person — not the original creator.

CRITICAL — DESCRIBE STYLE, NOT PERSON:
The description must work for any face, any person. Never describe:
- Hair color, hair style, or hair length
- Clothing colors, clothing brands, or outfit descriptions  
- Skin tone or physical features
- Anything specific to the person who appears in these images

Instead describe ONLY the visual treatment applied to the subject:
- How they are positioned (centered, offset left, full body, face-only)
- Their emotional energy (shocked, excited, serious, fearful)
- How they are composited into the scene (cutout, blended, natural)
- Camera angle (low angle, straight on, fisheye, overhead)

CRITICAL — TEXT DETECTION:
Many creators do NOT embed text directly in their thumbnail image.
- If NO text is embedded: write "no text overlay — clean visual composition"
- If text IS embedded: describe only placement, color, and style — never the words themselves

Focus on:
- Color palette (dominant colors, accent colors, background tones)
- Composition patterns (subject placement, background treatment, use of arrows/labels)
- Mood and energy (high-energy, dramatic, calm, cinematic, etc.)
- Lighting and post-processing style
- Recurring graphic elements (callout boxes, arrows, labels, borders)
- Subject positioning and expression energy — never physical description

CRITICAL: The "description" field MUST be under 380 characters. 2 tight sentences maximum.
The "name" field must be 1–2 words, title-case, evocative — a stylistic label, NOT the creator's channel name.
Examples: "Game React", "Split Compare", "Duh Reviews"

Return ONLY a JSON object:
{
  "name": "1-2 word style label",
  "description": "under 380 characters — 2 sentences max",
  "hasTextOverlay": true or false,
  "tags": ["tag1", "tag2", "tag3"],
  "category": "one of: gaming, vlogs, comedy, fitness, education, travel, sports, science, tutorials, business, finance, documentary, entertainment, other"
}`;

function base64ToAnthropic(dataUri: string): Anthropic.Messages.ImageBlockParam | null {
    if (!dataUri?.startsWith("data:")) return null;
    const [header, data] = dataUri.split(",");
    const mime = header.replace("data:", "").replace(";base64", "") as
        | "image/jpeg"
        | "image/png"
        | "image/webp"
        | "image/gif";
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(mime)) return null;
    return { type: "image", source: { type: "base64", media_type: mime, data } };
}

export async function POST(request: Request) {
    try {


        const session = await getServerSession(authOptions);
        const userId = session?.user?.id;

        if (!session?.user?.id) {
            return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
        }

        await dbConnect();
        const user = await User.findById(session.user.id);
        if (!user) {
            return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
        }

        // ── Plan-based style limit ─────────────────────────────────────────────
        if (!user) {
            return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
        }
        const plan: string = user.subscriptionPlan || "Free";
        const limit = PLAN_STYLE_LIMITS[plan] ?? 1;
        const existingCount = await Style.countDocuments({ creatorId: new mongoose.Types.ObjectId(userId) });
        if (existingCount >= limit) {
            return NextResponse.json({
                success: false,
                message: `Your ${plan} plan allows up to ${limit} style${limit === 1 ? "" : "s"}. Upgrade to create more.`,
                limitReached: true,
                limit,
                plan,
            }, { status: 403 });
        }

        // ── Credit check (5 credits required) ──────────────────────────────
        if ((user.credits ?? 0) < STYLE_CREDIT_COST) {
            return NextResponse.json({
                success: false,
                message: `Creating a style costs ${STYLE_CREDIT_COST} credits. You currently have ${user.credits ?? 0} credits. Please purchase more credits to continue.`,
                insufficientCredits: true,
                required: STYLE_CREDIT_COST,
                available: user.credits ?? 0,
            }, { status: 402 });
        }



        const body = await request.json();
        const images: string[] = body.images ?? [];

        if (!Array.isArray(images) || images.length < 1 || images.length > 3) {
            return NextResponse.json(
                { success: false, message: "Send 1 to 3 images for analysis" },
                { status: 400 }
            );
        }

        // Build content blocks: label + image for each
        const savedUrls = images.filter(image => typeof image === 'string' && image.startsWith('https://'));
        try { await ownedUploadUrls(session.user.id, savedUrls, 5 * 1024 * 1024); }
        catch (error) { if (error instanceof ProjectError) return NextResponse.json({ success: false, message: error.message }, { status: error.status }); throw error; }
        const content: Anthropic.Messages.ContentBlockParam[] = [];
        content.push({
            type: "text",
            text: `Here are ${images.length} thumbnails from a single YouTube creator. Analyze their visual style:`,
        });

        let valid = 0;
        for (let i = 0; i < images.length; i++) {
            const block: Anthropic.Messages.ImageBlockParam | null = savedUrls.includes(images[i]) ? { type: 'image', source: { type: 'url', url: images[i] } } : base64ToAnthropic(images[i]);
            if (!block) continue;
            content.push({ type: "text", text: `Thumbnail ${i + 1}/${images.length}:` });
            content.push(block);
            valid++;
        }

        if (valid < 1) {
            return NextResponse.json(
                { success: false, message: "Upload at least one valid JPG, PNG or WebP image for analysis." },
                { status: 400 }
            );
        }

        const message = await anthropic.messages.create({
            model: "claude-sonnet-4-6",
            max_tokens: 1024,
            system: SYSTEM_PROMPT,
            messages: [{ role: "user", content }],
        });

        assertProviderResponseAllowed(message);
        const textBlock = message.content.find((c) => c.type === "text");
        if (!textBlock || textBlock.type !== "text") {
            throw new Error("No text response from Claude");
        }

        const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("No JSON in response");

        const result = JSON.parse(jsonMatch[0]);

        const rawDesc: string = typeof result.description === "string" ? result.description : "";
        // Hard safety net — truncate to 395 chars so it always fits the 400-char DB limit
        const description = rawDesc.length > 395 ? rawDesc.slice(0, 392) + "..." : rawDesc;

        const rawName: string = typeof result.name === "string" ? result.name : "";
        const suggestedName = rawName.slice(0, 80); // respect DB maxlength

        return NextResponse.json({
            success: true,
            name: suggestedName,
            description,
            tags: Array.isArray(result.tags) ? result.tags.slice(0, 6) : [],
            category: typeof result.category === "string" ? result.category : "other",
        });
    } catch (error: any) {
        console.error("POST /api/styles/analyze error:", error);
        const friendly = generationError(error);
        return NextResponse.json(
            { success: false, message: friendly.message, code: friendly.code, canRetry: friendly.canRetry },
            { status: friendly.canRetry ? 503 : 422 }
        );
    }
}
