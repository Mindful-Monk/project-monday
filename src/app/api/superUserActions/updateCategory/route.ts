import dbConnect from '@/dbConnect/dbConnect';
import GeneratedImage from '@/models/generatedImage.model';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { readAdminRequest, imageIdSchema, adminRouteError } from '@/lib/adminRoute';

const schema = z.object({ imageId: imageIdSchema, categories: z.array(z.string().trim().min(1).max(100)).max(20) });

export async function POST(request: Request) {
  try {
    const { imageId, categories } = await readAdminRequest(request, schema);
    await dbConnect();
    const updated = await GeneratedImage.findByIdAndUpdate(imageId, { category: categories }, { new: true });
    if (!updated) return NextResponse.json({ success: false, message: 'Image not found' }, { status: 404 });
    return NextResponse.json({ success: true, message: 'Categories updated successfully', updated: { _id: updated._id, categories: updated.category } });
  } catch (error) { return adminRouteError(error); }
}
