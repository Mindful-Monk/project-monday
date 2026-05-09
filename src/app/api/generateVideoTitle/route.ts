import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import Anthropic from "@anthropic-ai/sdk";
import User from "@/models/user.model";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Repairs common AI JSON malformations before parsing.
 * e.g. `"viralScore">87` → `"viralScore":87`  (> used instead of :)
 */
function repairJson(raw: string): string {
  return raw
    // Fix "key">value → "key":value  (AI uses > instead of : after property names)
    .replace(/"(\s*)>/g, '"$1:')
    // Fix smart/curly quotes → straight quotes
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    // Remove trailing commas before } or ]
    .replace(/,(\s*[}\]])/g, '$1');
}

export async function POST(request: NextRequest) {
  try {
    // Check session
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    if (user.subscriptionStatus === 'expired') {
      return NextResponse.json(
        { success: false, message: "Subscription expired. Please renew." },
        { status: 403 }
      );
    }

    // ─── Credit / Free usage check ───
    const DAILY_LIMIT = parseInt(process.env.DAILY_IMAGE_EDIT_LIMIT || "5");

    function checkUsageLimit(user: any) {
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

      if (user.imageEditUsed < DAILY_LIMIT) {
        return { success: true, type: 'free' };
      }

      if (user.subscriptionCredits > 0) {
        return {
          success: true,
          type: 'subscription',
          message: "Daily limit reached, used 1 subscription credit."
        };
      }

      if (user.credits > 0) {
        return {
          success: true,
          type: 'credit',
          message: "Free limit reached, used 1 purchased credit instead."
        };
      }

      return {
        success: false,
        error: `Your daily limit resets in ${hours}h ${mins}m, or upgrade plan to continue`,
      };
    }

    const usage = checkUsageLimit(user);
    if (!usage.success) {
      return NextResponse.json(usage, { status: 403 });
    }

    const { topic, style, count } = await request.json();

    if (!topic || topic.trim().length === 0) {
      return NextResponse.json(
        { success: false, message: "Topic is required" },
        { status: 400 }
      );
    }

    const titleCount = Math.min(count || 5, 15);

    const styleInstructions: Record<string, string> = {
      viral: "Make them curiosity-driven, emotionally triggering, and use power words that compel clicks. Think MrBeast, Veritasium style.",
      professional: "Make them clean, authoritative, and trustworthy. Think TED talks, business channels.",
      clickbait: "Use extreme curiosity gaps, shocking claims, and emotional hooks. Capitalize key words. Use numbers, ellipsis, and brackets.",
      educational: "Make them clear, informative, and value-driven. Emphasize what the viewer will learn.",
      storytelling: "Frame them as compelling stories or narratives. Use 'How I...', 'The Story of...', 'What Happened When...' patterns.",
      seo: "Optimize for YouTube search. Front-load keywords, keep them concise, and match common search queries.",
    };

    const stylePrompt = styleInstructions[style] || styleInstructions.viral;

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: `You are a world-class YouTube packaging expert who has studied tens of thousands of viral videos and deeply understands Click-Through Rate (CTR) optimization. Generate exactly ${titleCount} YouTube video title ideas for the following topic:

Topic: "${topic}"

Style: ${stylePrompt}

Rules:
1. Each title should be under 70 characters (ideal for YouTube)
2. Use proven title formulas that get clicks
3. Make each title unique in approach/angle
4. Include a mix of formats (questions, lists, how-to, statements, challenges)
5. Optimize for YouTube's algorithm and human curiosity

You MUST return ONLY a JSON object (no markdown, no code blocks, no explanation). The JSON must have this exact schema:

{
  "primary": {
    "title": "The single best title you'd bet your channel on",
    "predictedCtr": "High",
    "viralScore": 95,
    "hookType": "Curiosity Gap",
    "breakdown": {
      "emotionalTrigger": "A short sentence about what emotion this title targets (e.g. curiosity, fear of missing out, shock)",
      "hookStrategy": "A short sentence explaining the specific hook formula used (e.g. unanswered question, impossible claim, social proof)",
      "targetAudience": "Who will click this — be specific (e.g. aspiring creators, tech enthusiasts, students)",
      "powerWords": ["list", "of", "power", "words", "used", "in", "title"],
      "whyItWorks": "2-3 sentences explaining exactly why this title will outperform others. Reference viewer psychology."
    }
  },
  "variations": [
    {
      "title": "Alternative title 1",
      "predictedCtr": "High",
      "viralScore": 88,
      "hookType": "Social Proof"
    }
  ]
}

The "primary" is the #1 recommended title. The "variations" array contains ALL remaining ${titleCount - 1} titles. predictedCtr can be "High", "Medium", or "Low". viralScore is 1-100. hookType is a 2-3 word label.`,
        },
      ],
    });

    // Extract text from response
    const textContent = message.content.find((c) => c.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("No text response from AI");
    }

    // Parse the JSON object from the response
    let result: any;
    try {
      const responseText = textContent.text.trim();
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON object found in response");

      // Repair common AI JSON malformations before parsing
      const repaired = repairJson(jsonMatch[0]);
      result = JSON.parse(repaired);
    } catch (parseError) {
      console.error("Failed to parse AI JSON response:", parseError, textContent.text);
      throw new Error("AI returned malformed data format.");
    }

    // ─── Deduct credits after successful generation ───
    if (usage.type === 'subscription') {
      user.subscriptionCredits -= 1;
    } else if (usage.type === 'credit') {
      user.credits -= 1;
    } else {
      user.imageEditUsed += 1;
    }
    await user.save();

    return NextResponse.json({
      success: true,
      primary: result.primary,
      variations: (result.variations || []).slice(0, titleCount - 1),
    });
  } catch (error: any) {
    console.error("Title generation error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to generate titles",
      },
      { status: 500 }
    );
  }
}
