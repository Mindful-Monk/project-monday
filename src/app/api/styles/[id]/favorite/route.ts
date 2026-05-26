import dbConnect from "@/dbConnect/dbConnect";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import Style from "@/models/style.model";
import mongoose from "mongoose";

/**
 * POST /api/styles/[id]/favorite
 * Toggles the current user's like on this style.
 * Returns { isFavorited: boolean, likeCount: number }
 */
export async function POST(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        const session = await getServerSession(authOptions);
        const userId = session?.user?.id;
        if (!userId) {
            return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
        }

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, message: "Invalid style ID" }, { status: 400 });
        }

        const style = await Style.findById(id);
        if (!style) {
            return NextResponse.json({ success: false, message: "Style not found" }, { status: 404 });
        }

        const userObjectId = new mongoose.Types.ObjectId(userId);
        const alreadyLiked = style.likedBy?.some(
            (lid: mongoose.Types.ObjectId) => lid.equals(userObjectId)
        ) ?? false;

        if (alreadyLiked) {
            // Un-favorite
            await Style.findByIdAndUpdate(id, {
                $pull: { likedBy: userObjectId },
            }, { strict: false });
            return NextResponse.json({ success: true, isFavorited: false });
        } else {
            // Favorite
            await Style.findByIdAndUpdate(id, {
                $addToSet: { likedBy: userObjectId },
            }, { strict: false });
            return NextResponse.json({ success: true, isFavorited: true });
        }
    } catch (error: any) {
        console.error("POST /api/styles/[id]/favorite error:", error);
        return NextResponse.json({ success: false, message: "Failed to toggle favorite" }, { status: 500 });
    }
}
