import { readJsonBody, RequestBodyError } from '@/lib/requestBody';
import { getDailyToolLimit } from '@/lib/toolUsage';
import { generationError } from '@/lib/humanizeError';
import { assertProviderResponseAllowed } from '@/lib/imageProviderErrors';
import dbConnect from '@/dbConnect/dbConnect';
import { z } from 'zod';
import { consumeToolUse, assertToolAllowance, JobValidationError } from '@/lib/jobService';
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

const RequestSchema = z.object({
  topic: z.string().trim().min(1, 'Enter a topic for your titles.').max(5000, 'Keep your topic under 5,000 characters.'),
  count: z.number().int().min(1).max(15, 'Choose up to 15 titles.').default(5),
  style: z.enum(['viral', 'professional', 'clickbait', 'educational', 'storytelling', 'seo']).default('viral'),
});
const title = z.object({ title: z.string().trim().min(1).max(500), predictedCtr: z.enum(['High', 'Medium', 'Low']), viralScore: z.number().min(0).max(100), hookType: z.string().max(500) });
const ResponseSchema = z.object({
  primary: title.extend({ breakdown: z.object({ emotionalTrigger: z.string(), hookStrategy: z.string(), targetAudience: z.string(), powerWords: z.array(z.string()), whyItWorks: z.string() }) }),
  variations: z.array(title),
});

export async function POST(request: NextRequest) {
  try {
    // Check session
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (request.headers.get('origin') !== process.env.NEXT_PUBLIC_API_URL) return NextResponse.json({ success: false, message: 'Refresh this page and try again.' }, { status: 403 });
    await dbConnect();
    const userId = session.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const dailyLimit = getDailyToolLimit();
    assertToolAllowance(user, dailyLimit);
    let body;
    try { body = await readJsonBody(request, 32_768); } catch (error) { if (error instanceof RequestBodyError && error.status === 413) throw error; return NextResponse.json({ success: false, message: 'Enter a topic and choose your title settings again.' }, { status: 400 }); }
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.path[0] === 'topic' ? 'Enter a topic between 1 and 5,000 characters.' : 'Choose a supported title style and between 1 and 15 titles.' }, { status: 400 });
    const { topic, style, count: titleCount } = parsed.data;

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
      model: "claude-haiku-4-5",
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

    assertProviderResponseAllowed(message);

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

    const validatedResult = ResponseSchema.safeParse(result);
    if (!validatedResult.success) throw new Error('AI returned malformed data format.');
    result = validatedResult.data;
    // Charge only after a usable response has passed validation.
    await consumeToolUse(userId, dailyLimit);

    return NextResponse.json({
      success: true,
      primary: result.primary,
      variations: (result.variations || []).slice(0, titleCount - 1),
    });
  } catch (error: unknown) {
    if (error instanceof RequestBodyError) return NextResponse.json({ success: false, message: error.message }, { status: error.status });
    if (error instanceof JobValidationError) return NextResponse.json({ success: false, message: error.message }, { status: error.statusCode });
    console.error("Title generation error:", error);
    const friendly = generationError(error);
    return NextResponse.json(
      {
        success: false,
        message: friendly.message,
        code: friendly.code,
        canRetry: friendly.canRetry,
      },
      { status: friendly.canRetry ? 503 : 422 }
    );
  }
}
