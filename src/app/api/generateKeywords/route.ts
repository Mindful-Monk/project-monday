import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { zodResponseFormat } from "openai/helpers/zod";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/models/user.model";

// Request validation schema
const RequestSchema = z.object({
  topic: z.string().min(1, "Topic must be a non-empty string").max(300, "Too long length").default("how to make thumbnail"),
  count: z.number().int().min(1).max(50, "Count must be between 1 and 50").default(10),
  includeMetrics: z.boolean().default(true),
});
type RequestBody = z.infer<typeof RequestSchema>;

// Zod schema for structured AI response
const Keyword = z.object({
  keyword: z.string(),
  searchVolume: z.number(),
  keywordDifficulty: z.number().min(0).max(100),
  competitionLevel: z.enum(["Low", "Medium", "High"]),
  overallOpportunityScore: z.number().min(0).max(100),
  trendIndicator: z.enum(["Declining", "Stable", "Rising", "Explosive"]),
  clickPotential: z.enum(["High", "Medium", "Low"]),
  estimatedCTR: z.number().min(0).max(100),
});

// ✅ wrap array in object (required by OpenAI)
const KeywordResponse = z.object({
  keywords: z.array(Keyword),
});

type KeywordType = z.infer<typeof Keyword>;
type KeywordResponseType = z.infer<typeof KeywordResponse>;

const generatePrompt = (topic: string, count: number) => `
As a YouTube SEO expert and keyword research specialist, analyze and provide ${count} highly relevant keywords for "${topic}" that are currently trending on YouTube.

ANALYSIS REQUIREMENTS:
- Focus on keywords with strong search volume and engagement potential
- Consider seasonal trends, recent algorithm changes, and current viewer behavior
- Prioritize keywords that balance search volume with realistic ranking opportunities
- Include a mix of short-tail and long-tail keywords
- Consider user search intent and content performance metrics

RANKING CRITERIA:
1. Current trending status on YouTube (primary factor)
2. Search volume and growth trajectory
3. Competition analysis and ranking difficulty
4. Click-through rate potential
5. Content creator adoption rate
6. Audience engagement patterns

KEYWORD EVALUATION:
- Search Volume: Estimate monthly searches (realistic numbers)
- Keyword Difficulty: SEO competition score (0-100)
- Competition Level: Overall competition assessment
- Opportunity Score: Combined metric considering all factors
- Trend Indicator: Current momentum (Declining/Stable/Rising/Explosive)
- Click Potential: Likelihood of generating clicks
- Estimated CTR: Expected click-through rate

Please ensure keywords are ordered from most trending (#1) to least trending (#${count}) based on current YouTube performance data and trends.
`;

export async function POST(request: NextRequest) {

  const session = await getServerSession(authOptions)
  const userId = session?.user.id

  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
  if (request.headers.get("origin") !== allowedOrigin) {
    return NextResponse.json({ success: false, message: "Unknown request" }, { status: 403 });
  }

  const user = await User.findById(userId);
  if (!user) {
    return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
  }

  if (user.subscriptionStatus === 'expired') {
    return NextResponse.json({ success: false, message: "Subscription expired. Please renew." }, { status: 403 });
  }

  const DAILY_LIMIT = parseInt(process.env.DAILY_IMAGE_EDIT_LIMIT || "5");

  async function checkUsageLimit(user: any) {
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const lastReset = user.usageLastResetDate
      ? user.usageLastResetDate.toISOString().slice(0, 10)
      : null;

    // Reset daily counter if new day
    if (lastReset !== today) {
      user.imageEditUsed = 0;
      user.usageLastResetDate = new Date();
    }

    const now = new Date();
    const resetAt = new Date();
    resetAt.setUTCHours(24, 0, 0, 0); // midnight UTC, adjust if needed
    const diffMs = resetAt.getTime() - now.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs / (1000 * 60)) % 60);

    // Case 1: User still within free daily limit
    if (user.imageEditUsed < DAILY_LIMIT) {
      return { success: true, type: 'free' };
    }

    // Case 2: Daily free limit reached, use Subscription Credits first
    if (user.subscriptionCredits > 0) {
      return {
        success: true,
        type: 'subscription',
        message: "Daily limit reached, used 1 subscription credit."
      };
    }

    // Case 3: Daily free limit reached, user has purchased credits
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

  const usage = await checkUsageLimit(user);
  if (!usage.success) {
    return NextResponse.json(usage, { status: 403 });
  }

  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ success: false, error: "Missing API key" }, { status: 500 });
    }

    let requestData: Partial<RequestBody> = {};
    try {
      requestData = await request.json();
    } catch {
      requestData = {};
    }

    const validation = RequestSchema.safeParse(requestData);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: validation.error.format() },
        { status: 400 }
      );
    }

    const { topic, count, includeMetrics } = validation.data;

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-search-preview",
      web_search_options: {},
      messages: [
        { role: "system", content: "Extract keyword research data." },
        { role: "user", content: generatePrompt(topic, count) },
      ],
      response_format: zodResponseFormat(KeywordResponse, "keywordResponse"),
    });

    //Handle both parsed & raw JSON cases
    let parsed: KeywordResponseType | undefined;

    if ((completion.choices[0].message as any).parsed) {
      parsed = (completion.choices[0].message as any).parsed;
    } else if (completion.choices[0].message.content) {
      try {
        parsed = KeywordResponse.parse(JSON.parse(completion.choices[0].message.content));
      } catch (err) {
        console.error("JSON parse error:", err, completion.choices[0].message.content);
      }
    }

    if (!parsed || !parsed.keywords || parsed.keywords.length === 0) {
      console.error("Parsed response was empty:", completion.choices[0].message);
      return NextResponse.json({ success: false, error: "AI returned empty keywords" }, { status: 500 });
    }

    const keywords: KeywordType[] = parsed.keywords;

    //Metadata
    const responseMetadata = {
      generatedAt: new Date().toISOString(),
      topic: topic.trim(),
      totalKeywords: keywords.length,
      model: "neamx keyword generator",
      requestId: crypto.randomUUID(),
    };

    const responseData = {
      keywords,
      metadata: responseMetadata,
      ...(includeMetrics && {
        summary: {
          highOpportunityKeywords: keywords.filter(k => k.overallOpportunityScore >= 70).length,
          risingTrends: keywords.filter(k => ["Rising", "Explosive"].includes(k.trendIndicator)).length,
          averageSearchVolume: Math.round(keywords.reduce((sum, k) => sum + k.searchVolume, 0) / keywords.length),
          averageDifficulty: Math.round(keywords.reduce((sum, k) => sum + k.keywordDifficulty, 0) / keywords.length),
        },
      }),
    };

    // Update user usage/credits based on earlier check
    // Update user usage/credits based on priority
    if (usage.type === 'subscription') {
      user.subscriptionCredits -= 1;
    } else if (usage.type === 'credit') {
      user.credits -= 1;
    } else {
      user.imageEditUsed += 1;
    }

    await user.save();

    return NextResponse.json({ success: true, data: responseData }, { status: 200 });
  } catch (err) {
    console.error("API Error:", err);
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}
