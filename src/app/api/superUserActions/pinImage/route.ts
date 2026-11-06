import dbConnect from '@/dbConnect/dbConnect';
import GeneratedImage from '@/models/generatedImage.model';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { readAdminRequest, imageIdSchema, adminRouteError } from '@/lib/adminRoute';

const schema = z.object({ imageId: imageIdSchema, unpin: z.boolean().optional() });

export async function POST(request: Request) {
  try {
    const { imageId, unpin } = await readAdminRequest(request, schema);
    await dbConnect();
    let pinnedOrder = 0;
    if (!unpin) {
      const top = await GeneratedImage.findOne({ showInExplore: true }).sort({ pinnedOrder: -1 }).select('pinnedOrder').lean<{ pinnedOrder?: number } | null>();
      pinnedOrder = (top?.pinnedOrder || 0) + 1;
    }
    const updated = await GeneratedImage.findByIdAndUpdate(imageId, { pinnedOrder }, { new: true });
    if (!updated) return NextResponse.json({ success: false, message: 'Image not found' }, { status: 404 });
    return NextResponse.json({ success: true, message: unpin ? 'Image unpinned' : `Image pinned at position ${pinnedOrder}`, updated });
  } catch (error) { return adminRouteError(error); }
}
