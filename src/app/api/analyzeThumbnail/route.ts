import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/dbConnect/dbConnect";
import User from "@/models/user.model";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const ANALYSIS_COST = 2; // credits
const FETCH_TIMEOUT_MS = 8000; // image fetch hard cap

// Trusted hostnames for URL-based image fetches (SSRF protection)
const TRUSTED_IMAGE_HOSTS = new Set([
  "img.youtube.com",
  "i.ytimg.com",
  "i9.ytimg.com",
]);

// ─── Prompt ──────────────────────────────────────────────────────────────────────

function buildPrompt(videoTitle?: string): string {
  const titleContext = videoTitle
    ? `\n\nVIDEO TITLE: "${videoTitle}"\nIMPORTANT: Evaluate how well the thumbnail matches and complements this title. Does the thumbnail make you want to click when paired with this title? Does it add visual intrigue without repeating the title text? Factor title-thumbnail synergy into the clickImpulse and curiosityGap scores.`
    : "";

  return `You are an expert YouTube thumbnail analyst. You work as a consultant for top YouTubers (MrBeast, MKBHD, Ali Abdaal, etc).${titleContext}

Analyze this YouTube thumbnail image and provide a detailed virality assessment. Return ONLY valid JSON with this exact structure — no markdown, no backticks, no explanation outside the JSON:

{
  "overall": <0-100 composite virality score>,
  "scores": {
    "visualImpact": <0-100 — Colors, contrast, saturation, composition quality>,
    "textPull": <0-100 — Headline/text clarity, readability at small size, curiosity factor>,
    "emotionScore": <0-100 — Facial expression intensity, emotional resonance, human connection>,
    "clickImpulse": <0-100 — Overall "I NEED to click this" feeling, CTR likelihood>,
    "distractionRisk": <0-100 — How cluttered/busy it is. HIGH = BAD (too cluttered)>,
    "curiosityGap": <0-100 — Does it tease without revealing? Does it create FOMO?>
  },
  "explanations": {
    "visualImpact": "<1-2 sentence explanation of why this score>",
    "textPull": "<1-2 sentence explanation>",
    "emotionScore": "<1-2 sentence explanation>",
    "clickImpulse": "<1-2 sentence explanation>",
    "distractionRisk": "<1-2 sentence explanation>",
    "curiosityGap": "<1-2 sentence explanation>"
  },
  "fixes": [
    "<specific actionable fix 1>",
    "<specific actionable fix 2>",
    "<specific actionable fix 3>",
    "<specific actionable fix 4>",
    "<specific actionable fix 5>"
  ],
  "fixPrompt": "<A complete, specific prompt that could be given to an AI thumbnail generator to create an improved version of this thumbnail. Include specific instructions about colors, composition, text placement, expressions, and style changes based on the weaknesses you identified. Make it detailed and actionable.>"
}

SCORING GUIDELINES:
- 90-100: Elite tier (MrBeast/top 0.1% level)
- 70-89: Very good (top 5% of YouTube)
- 50-69: Average (needs improvement)
- 30-49: Below average (significant issues)
- 0-29: Poor (major overhaul needed)

Be honest and critical. Most thumbnails should score 40-70. Only truly exceptional ones deserve 80+.
For distractionRisk: a HIGH score means the thumbnail IS cluttered (bad). A LOW score means it's clean (good).`;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────────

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

// SSRF protection: only allow trusted hostnames for URL-based image fetches
function isUrlAllowed(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    // Only HTTPS to trusted hosts
    if (parsed.protocol !== "https:") return false;
    return TRUSTED_IMAGE_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

// Fetch image with timeout (prevents hanging requests)
async function fetchImageWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timeout);
  }
}

// ─── Route ───────────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
    if (request.headers.get("origin") !== allowedOrigin) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    await dbConnect();
    const userId = session.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    if (user.subscriptionStatus === "expired") {
      return NextResponse.json(
        { success: false, message: "Subscription expired. Please renew." },
        { status: 403 }
      );
    }

    // ── Free quota check (shared with image editing) ─────────────────────────
    const DAILY_LIMIT = parseInt(process.env.DAILY_VIRALITY_LIMIT || "2", 10);

    const today = new Date().toISOString().slice(0, 10);
    const lastReset = user.usageLastResetDate
      ? user.usageLastResetDate.toISOString().slice(0, 10)
      : null;

    if (lastReset !== today) {
      user.imageEditUsed = 0;
      user.usageLastResetDate = new Date();
    }

    const now = new Date();
    const resetAt = new Date();
    resetAt.setUTCHours(24, 0, 0, 0);
    const diffMs = resetAt.getTime() - now.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs / (1000 * 60)) % 60);

    let usageType: "free" | "subscription" | "credit" = "free";

    if (user.imageEditUsed < DAILY_LIMIT) {
      usageType = "free";
    } else if (user.subscriptionCredits > 0) {
      usageType = "subscription";
    } else if (user.credits > 0) {
      usageType = "credit";
    } else {
      return NextResponse.json(
        {
          success: false,
          error: `Your daily limit resets in ${hours}h ${mins}m, or upgrade plan to continue`,
        },
        { status: 403 }
      );
    }

    // ── Parse request ────────────────────────────────────────────────────────
    const body = await request.json();
    const { imageBase64, imageUrl, videoTitle } = body;

    if (!imageBase64 && !imageUrl) {
      return NextResponse.json({ success: false, message: "Image is required" }, { status: 400 });
    }

    // Build image content for Claude
    const content: Anthropic.Messages.ContentBlockParam[] = [];

    if (imageBase64) {
      const block = base64ToAnthropic(imageBase64);
      if (block) content.push(block);
    } else if (imageUrl) {
      // ── SSRF protection: validate hostname before fetching ─────────────────
      if (!isUrlAllowed(imageUrl)) {
        return NextResponse.json(
          { success: false, message: "Image URL must be from a supported source (YouTube)" },
          { status: 400 }
        );
      }

      // ── Fetch with timeout to prevent hanging ──────────────────────────────
      try {
        const imgRes = await fetchImageWithTimeout(imageUrl, FETCH_TIMEOUT_MS);
        if (!imgRes.ok) throw new Error(`Image fetch returned ${imgRes.status}`);

        // Cap image size at 10MB to prevent memory abuse
        const contentLength = imgRes.headers.get("content-length");
        if (contentLength && parseInt(contentLength, 10) > 10 * 1024 * 1024) {
          return NextResponse.json(
            { success: false, message: "Image too large (max 10MB)" },
            { status: 400 }
          );
        }

        const arrayBuf = await imgRes.arrayBuffer();
        if (arrayBuf.byteLength > 10 * 1024 * 1024) {
          return NextResponse.json(
            { success: false, message: "Image too large (max 10MB)" },
            { status: 400 }
          );
        }

        const base64 = Buffer.from(arrayBuf).toString("base64");
        const contentType = imgRes.headers.get("content-type") || "image/jpeg";
        const mimeRaw = contentType.split(";")[0].trim();

        if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(mimeRaw)) {
          return NextResponse.json(
            { success: false, message: "Unsupported image format from URL" },
            { status: 400 }
          );
        }
        const mime = mimeRaw as "image/jpeg" | "image/png" | "image/webp" | "image/gif";

        content.push({
          type: "image",
          source: { type: "base64", media_type: mime, data: base64 },
        });
      } catch (err: any) {
        const isAbort = err?.name === "AbortError";
        return NextResponse.json(
          {
            success: false,
            message: isAbort
              ? "Image fetch timed out. Please try again or upload directly."
              : "Could not fetch image from URL",
          },
          { status: 400 }
        );
      }
    }

    if (content.length === 0) {
      return NextResponse.json({ success: false, message: "Invalid image format" }, { status: 400 });
    }

    content.push({ type: "text", text: buildPrompt(videoTitle) });

    // ── Call Claude ───────────────────────────────────────────────────────────
    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 2000,
      messages: [{ role: "user", content }],
    });

    // Parse response
    const textBlock = message.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return NextResponse.json({ success: false, message: "AI returned no analysis" }, { status: 500 });
    }

    let analysis;
    try {
      let raw = textBlock.text.trim();
      if (raw.startsWith("```")) {
        raw = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
      }
      analysis = JSON.parse(raw);
    } catch {
      console.error("Failed to parse Claude response:", textBlock.text);
      return NextResponse.json(
        { success: false, message: "AI returned invalid analysis format" },
        { status: 500 }
      );
    }

    // ── Deduct credits / increment usage ─────────────────────────────────────
    if (usageType === "free") {
      user.imageEditUsed += 1;
    } else if (usageType === "subscription") {
      user.subscriptionCredits -= ANALYSIS_COST;
    } else {
      user.credits -= ANALYSIS_COST;
    }
    await user.save();

    return NextResponse.json({
      success: true,
      analysis,
      usageType,
    });
  } catch (error: any) {
    console.error("analyzeThumbnail error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}