import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";

import { extractVideoId } from '@/lib/youtube';
import { readJsonBody, RequestBodyError } from '@/lib/requestBody';
import { z } from 'zod';

const requestSchema = z.object({ url: z.string().min(1).max(4096) });

export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    try {
        const parsed = requestSchema.safeParse(await readJsonBody(request, 8192));
        if (!parsed.success) {
            return NextResponse.json({ success: false, message: "URL is required" }, { status: 400 });
        }

        const videoId = extractVideoId(parsed.data.url);
        if (!videoId) {
            return NextResponse.json({ success: false, message: "Invalid YouTube URL" }, { status: 400 });
        }

        // Use YouTube oEmbed API — no API key needed
        const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
        // Check the thumbnail in parallel with metadata; keep the fallback on failure.
        const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
        const fallbackThumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
        const [res, hasMaxResolution] = await Promise.all([
            fetch(oembedUrl, { cache: 'no-store', signal: AbortSignal.timeout(10_000), redirect: 'error' }),
            fetch(thumbnailUrl, { method: 'HEAD', signal: AbortSignal.timeout(5000), redirect: 'error' })
                .then(response => response.ok).catch(() => false),
        ]);

        if (!res.ok) {
            return NextResponse.json(
                { success: false, message: "Could not fetch video info. The video may be private or unavailable." },
                { status: 404 }
            );
        }

        const data = await res.json();
        const title = data.title || "";

        const finalThumbnailUrl = hasMaxResolution ? thumbnailUrl : fallbackThumbnailUrl;

        return NextResponse.json({
            success: true,
            title,
            thumbnailUrl: finalThumbnailUrl,
            videoId,
        });
    } catch (error: unknown) {
        if (error instanceof RequestBodyError) return NextResponse.json({ success: false, message: error.message }, { status: error.status });
        console.error("fetchYoutubeTitle error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch video info" },
            { status: 500 }
        );
    }
}
