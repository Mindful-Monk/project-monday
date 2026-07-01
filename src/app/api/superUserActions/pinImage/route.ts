import dbConnect from '@/dbConnect/dbConnect';
import GeneratedImage from '@/models/generatedImage.model';
import { NextRequest, NextResponse } from 'next/server';
import { authOptions } from '../../auth/[...nextauth]/options';
import { getServerSession } from 'next-auth';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const user = session?.user;

  if (!user || !user.isSuperUser) {
    return NextResponse.json(
      { success: false, message: 'Forbidden – Not a superuser' },
      { status: 403 }
    );
  }

  const { imageId, unpin } = await req.json();

  if (!imageId) {
    return NextResponse.json(
      { success: false, message: 'imageId is required' },
      { status: 400 }
    );
  }

  try {
    await dbConnect();

    if (unpin) {
      // Unpin: reset pinnedOrder to 0
      const updated = await GeneratedImage.findByIdAndUpdate(
        imageId,
        { pinnedOrder: 0 },
        { new: true }
      );

      if (!updated) {
        return NextResponse.json(
          { success: false, message: 'Image not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, message: 'Image unpinned', updated });
    }

    // Pin: find current max pinnedOrder and increment by 1
    const topResult = await GeneratedImage.findOne({ showInExplore: true })
      .sort({ pinnedOrder: -1 })
      .select('pinnedOrder')
      .lean() as { pinnedOrder?: number } | null;

    const newPinnedOrder = ((topResult?.pinnedOrder) || 0) + 1;

    const updated = await GeneratedImage.findByIdAndUpdate(
      imageId,
      { pinnedOrder: newPinnedOrder },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Image not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Image pinned at position ${newPinnedOrder}`,
      updated,
    });
  } catch (error) {
    console.error('Error in pinImage API:', error);
    return NextResponse.json(
      { success: false, message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
