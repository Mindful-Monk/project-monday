import dbConnect from '@/dbConnect/dbConnect';
import GeneratedImage from '@/models/generatedImage.model';
import { NextResponse } from 'next/server';
import { authOptions } from '../auth/[...nextauth]/options';
import { getServerSession } from 'next-auth';
import mongoose from 'mongoose';
import { z } from 'zod';
import { readJsonBody, RequestBodyError } from '@/lib/requestBody';
import { assertRequestOrigin } from '@/lib/requestOrigin';

const schema = z.object({ imageId: z.string().regex(/^[a-f\d]{24}$/i) });

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ success: false, message: 'You must be logged in to like images.' }, { status: 401 });
    assertRequestOrigin(request);
    const parsed = schema.safeParse(await readJsonBody(request, 2048));
    if (!parsed.success) return NextResponse.json({ success: false, message: 'Invalid imageId.' }, { status: 400 });
    await dbConnect();
    const userId = new mongoose.Types.ObjectId(session.user.id);
    // Toggle in one atomic update so simultaneous clicks cannot read the same old state.
    const updated = await GeneratedImage.findOneAndUpdate({
      _id: parsed.data.imageId,
      ...(session.user.isSuperUser ? {} : { $or: [{ showInExplore: true }, { userId }] }),
    }, [{ $set: { likedBy: { $let: {
      vars: { likes: { $ifNull: ['$likedBy', []] } },
      in: { $cond: [
        { $in: [userId, '$$likes'] },
        { $setDifference: ['$$likes', [userId]] },
        { $concatArrays: ['$$likes', [userId]] },
      ] },
    } } } }], { new: true, select: 'likedBy' }).lean<{ likedBy?: mongoose.Types.ObjectId[] } | null>();
    if (!updated) return NextResponse.json({ success: false, message: 'Image not found.' }, { status: 404 });
    return NextResponse.json({ success: true, liked: updated.likedBy?.some(id => id.equals(userId)) ?? false, likeCount: updated.likedBy?.length ?? 0 });
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ success: false, message: error.message }, { status: error.status });
    console.error('Error toggling like:', error instanceof Error ? error.name : 'Unknown error');
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
