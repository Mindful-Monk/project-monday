import dbConnect from '@/dbConnect/dbConnect';
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import Style from '@/models/style.model';
import mongoose from 'mongoose';
import { assertRequestOrigin } from '@/lib/requestOrigin';
import { RequestBodyError } from '@/lib/requestBody';

/** Toggle a visible/owned style atomically without exposing other users' IDs. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId) return NextResponse.json({ success: false, message: 'Not authenticated' }, { status: 401 });
    assertRequestOrigin(request);
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: 'Invalid style ID' }, { status: 400 });
    await dbConnect();
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const updated = await Style.findOneAndUpdate({
      _id: id,
      ...(session.user.isSuperUser ? {} : { $or: [{ isPublic: true }, { creatorId: userObjectId }] }),
    }, [{ $set: { likedBy: { $let: {
      vars: { likes: { $ifNull: ['$likedBy', []] } },
      in: { $cond: [
        { $in: [userObjectId, '$$likes'] },
        { $setDifference: ['$$likes', [userObjectId]] },
        { $concatArrays: ['$$likes', [userObjectId]] },
      ] },
    } } } }], { new: true, select: 'likedBy' }).lean();
    if (!updated) return NextResponse.json({ success: false, message: 'Style not found' }, { status: 404 });
    return NextResponse.json({ success: true, isFavorited: updated.likedBy.some(id => id.equals(userObjectId)) });
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ success: false, message: error.message }, { status: error.status });
    console.error('Could not toggle style favorite:', error instanceof Error ? error.name : 'Unknown error');
    return NextResponse.json({ success: false, message: 'Failed to toggle favorite' }, { status: 500 });
  }
}
