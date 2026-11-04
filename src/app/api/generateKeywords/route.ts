import { readJsonBody, RequestBodyError } from '@/lib/requestBody';
import { getDailyToolLimit } from '@/lib/toolUsage';
import { generationError } from '@/lib/humanizeError';
import { assertProviderResponseAllowed } from '@/lib/imageProviderErrors';
import dbConnect from '@/dbConnect/dbConnect';
import { consumeToolUse, assertToolAllowance, JobValidationError } from '@/lib/jobService';
import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { zodResponseFormat } from "openai/helpers/zod";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/models/user.model";

// Request validation schema
const RequestSchema = z.object({
  topic: z.string().trim().min(1, "Enter a topic for your keyword search.").max(300, "Keep your topic under 300 characters."),
  count: z.number().int().min(1).max(50, "Count must be between 1 and 50").default(10),
  includeMetrics: z.boolean().default(true),
});

// Zod schema for structured AI response
const Keyword = z.object({
  keyword: z.string().trim().min(1),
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
  try {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
    if (request.headers.get("origin") !== allowedOrigin) {
      return NextResponse.json({ success: false, message: "Unknown request" }, { status: 403 });
    }

    await dbConnect();
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    const dailyLimit = getDailyToolLimit();
    assertToolAllowance(user, dailyLimit);

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ success: false, error: "Keyword search is temporarily unavailable. Please try again later." }, { status: 500 });
    }

    let requestData: unknown = {};
    try {
      requestData = await readJsonBody(request, 8192);
    } catch (error) {
      if (error instanceof RequestBodyError && error.status === 413) throw error;
      return NextResponse.json({ success: false, error: 'Enter a topic and choose your keyword settings again.' }, { status: 400 });
    }

    const validation = RequestSchema.safeParse(requestData);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0]?.path[0] === 'topic' ? 'Enter a topic between 1 and 300 characters.' : 'Choose between 1 and 50 keywords and check your search settings.' },
        { status: 400 }
      );
    }

    const { topic, count, includeMetrics } = validation.data;

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await openai.chat.completions.create({
      model: "gpt-5-search-api",
      web_search_options: {},
      messages: [
        { role: "system", content: "Extract keyword research data." },
        { role: "user", content: generatePrompt(topic, count) },
      ],
      response_format: zodResponseFormat(KeywordResponse, "keywordResponse"),
    });

    assertProviderResponseAllowed(completion);

    //Handle both parsed & raw JSON cases
    let parsed: KeywordResponseType | undefined;

    if ((completion.choices[0].message as any).parsed) {
      parsed = KeywordResponse.parse((completion.choices[0].message as any).parsed);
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

    // Charge only after a usable response has passed validation.
    await consumeToolUse(userId, dailyLimit);

    return NextResponse.json({ success: true, data: responseData }, { status: 200 });
  } catch (err) {
    if (err instanceof RequestBodyError) return NextResponse.json({ success: false, message: err.message, error: err.message }, { status: err.status });
    if (err instanceof JobValidationError) return NextResponse.json({ success: false, message: err.message, error: err.message }, { status: err.statusCode });
    console.error("API Error:", err);
    const friendly = generationError(err);
    return NextResponse.json({ success: false, message: friendly.message, error: friendly.message, code: friendly.code, canRetry: friendly.canRetry }, { status: friendly.canRetry ? 503 : 422 });
  }
}
