import dbConnect from "@/dbConnect/dbConnect";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import Style from "@/models/style.model";
import mongoose from "mongoose";
import { assertRequestOrigin } from '@/lib/requestOrigin';
import { RequestBodyError } from '@/lib/requestBody';

/**
 * GET /api/styles/[id]
 * Retrieves a style by its ID if it is public, belongs to the user, or user is a superuser.
 */
export async function GET(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await context.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, message: "Invalid style ID" }, { status: 400 });
        }

        await dbConnect();
        const style = await Style.findById(id).select('-likedBy');
        if (!style) {
            return NextResponse.json({ success: false, message: "Style not found" }, { status: 404 });
        }

        // Access check
        const session = await getServerSession(authOptions);
        const userId = session?.user?.id;
        const isSuperUser = session?.user?.isSuperUser;

        if (!style.isPublic && style.creatorId.toString() !== userId && !isSuperUser) {
            return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
        }

        return NextResponse.json({ success: true, data: style }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error: unknown) {
        console.error("GET /api/styles/[id] error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch style" },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/styles/[id]
 * Deletes the style only if it belongs to the authenticated user.
 */
export async function DELETE(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const userId = session?.user?.id;
        if (!userId) {
            return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
        }

        assertRequestOrigin(request);
        await dbConnect();
        const { id } = await context.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, message: "Invalid style ID" }, { status: 400 });
        }

        const style = await Style.findById(id);
        if (!style) {
            return NextResponse.json({ success: false, message: "Style not found" }, { status: 404 });
        }

        // Only the creator can delete
        if (style.creatorId.toString() !== userId) {
            return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
        }

        await Style.findByIdAndDelete(id);

        return NextResponse.json({ success: true });
    } catch (error: unknown) {
        if (error instanceof RequestBodyError) return NextResponse.json({ success: false, message: error.message }, { status: error.status });
        console.error("DELETE /api/styles/[id] error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to delete style" },
            { status: 500 }
        );
    }
}
