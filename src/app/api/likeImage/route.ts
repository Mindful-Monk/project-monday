import dbConnect from '@/dbConnect/dbConnect';
import GeneratedImage from '@/models/generatedImage.model';
import { NextRequest, NextResponse } from 'next/server';
import { authOptions } from '../auth/[...nextauth]/options';
import { getServerSession } from 'next-auth';
import mongoose from 'mongoose';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: 'You must be logged in to like images.' },
      { status: 401 }
    );
  }

  const { imageId } = await req.json();

  if (!imageId || !mongoose.Types.ObjectId.isValid(imageId)) {
    return NextResponse.json(
      { success: false, message: 'Invalid imageId.' },
      { status: 400 }
    );
  }

  try {
    await dbConnect();

    const userId = new mongoose.Types.ObjectId(session.user.id);

    // Check current state
    const image = await GeneratedImage.findById(imageId).select('likedBy').lean() as { likedBy?: mongoose.Types.ObjectId[] } | null;

    if (!image) {
      return NextResponse.json(
        { success: false, message: 'Image not found.' },
        { status: 404 }
      );
    }

    const alreadyLiked = image.likedBy?.some(
      (id) => id.toString() === userId.toString()
    );

    const updated = await GeneratedImage.findByIdAndUpdate(
      imageId,
      alreadyLiked
        ? { $pull: { likedBy: userId } }    // unlike
        : { $addToSet: { likedBy: userId } }, // like (idempotent)
      { new: true, select: 'likedBy' }
    ).lean() as { likedBy?: mongoose.Types.ObjectId[] } | null;

    const likeCount = updated?.likedBy?.length ?? 0;
    const liked = !alreadyLiked;

    return NextResponse.json({ success: true, liked, likeCount });
  } catch (error) {
    console.error('Error toggling like:', error);
    return NextResponse.json(
      { success: false, message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
