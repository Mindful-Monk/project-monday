import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";

/**
 * Extract YouTube video ID from various URL formats.
 */
function extractVideoId(url: string): string | null {
    try {
        const parsed = new URL(url);
        // youtube.com/watch?v=ID
        if (parsed.hostname.includes("youtube.com") && parsed.searchParams.has("v")) {
            return parsed.searchParams.get("v");
        }
        // youtube.com/shorts/ID
        const shortsMatch = parsed.pathname.match(/\/shorts\/([a-zA-Z0-9_-]{11})/);
        if (shortsMatch) return shortsMatch[1];
        // youtu.be/ID
        if (parsed.hostname === "youtu.be") {
            return parsed.pathname.slice(1).split("/")[0] || null;
        }
        // youtube.com/embed/ID
        const embedMatch = parsed.pathname.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
        if (embedMatch) return embedMatch[1];
    } catch {
        return null;
    }
    return null;
}

export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { url } = body;

        if (!url || typeof url !== "string") {
            return NextResponse.json({ success: false, message: "URL is required" }, { status: 400 });
        }

        const videoId = extractVideoId(url.trim());
        if (!videoId) {
            return NextResponse.json({ success: false, message: "Invalid YouTube URL" }, { status: 400 });
        }

        // Use YouTube oEmbed API — no API key needed
        const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
        const res = await fetch(oembedUrl, { cache: "no-store" });

        if (!res.ok) {
            return NextResponse.json(
                { success: false, message: "Could not fetch video info. The video may be private or unavailable." },
                { status: 404 }
            );
        }

        const data = await res.json();
        const title = data.title || "";

        // YouTube thumbnail URLs (highest quality first)
        const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
        // Fallback: hqdefault if maxres doesn't exist
        const fallbackThumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

        // Check if maxres exists
        let finalThumbnailUrl = fallbackThumbnailUrl;
        try {
            const thumbCheck = await fetch(thumbnailUrl, { method: "HEAD" });
            if (thumbCheck.ok) {
                finalThumbnailUrl = thumbnailUrl;
            }
        } catch {
            // fallback is fine
        }

        return NextResponse.json({
            success: true,
            title,
            thumbnailUrl: finalThumbnailUrl,
            videoId,
        });
    } catch (error: any) {
        console.error("fetchYoutubeTitle error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch video info" },
            { status: 500 }
        );
    }
}
