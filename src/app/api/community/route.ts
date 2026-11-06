import dbConnect from '@/dbConnect/dbConnect';
import { readJsonBody } from '@/lib/requestBody';
import { assertRequestOrigin } from '@/lib/requestOrigin';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Post from '@/models/communityPost.model';
import { submissionSchema, featureStatuses, feedbackStatuses } from '@/lib/community';
import { communityViewer, publicPostProjection, communityError } from '@/lib/community-server';

export async function GET(request: Request) {
  try {
    const viewer = await communityViewer();
    const params = new URL(request.url).searchParams;
    const kind = params.get('kind') === 'feedback' ? 'feedback' : 'feature';
    if (kind === 'feedback' && !viewer) return NextResponse.json({ message: 'Sign in to view your feedback.' }, { status: 401 });
    await dbConnect();
    const match: Record<string, unknown> = { kind };
    if (kind === 'feedback' && !viewer?.admin) match.authorId = new mongoose.Types.ObjectId(viewer!.id);
    const status = params.get('status');
    if (status && [...featureStatuses, ...feedbackStatuses].includes(status as typeof featureStatuses[number])) match.status = status;
    const search = (params.get('search') || '').trim().slice(0, 120);
    if (search) match.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    const page = Math.max(1, Math.min(10000, Number(params.get('page')) || 1)) | 0;
    const [posts, total] = await Promise.all([
      Post.aggregate([
        { $match: match }, { $project: publicPostProjection(viewer?.id) },
        { $sort: params.get('sort') === 'votes' ? { voteCount: -1, createdAt: -1, _id: -1 } : { createdAt: -1, _id: -1 } },
        { $skip: (page - 1) * 12 }, { $limit: 12 },
      ]), Post.countDocuments(match),
    ]);
    return NextResponse.json({ posts, total, page, pages: Math.ceil(total / 12), isAdmin: Boolean(viewer?.admin) }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) { return communityError(error); }
}

export async function POST(request: Request) {
  try {
    const viewer = await communityViewer();
    if (!viewer) return NextResponse.json({ message: 'Sign in to submit a post.' }, { status: 401 });
    assertRequestOrigin(request);
    const data = submissionSchema.parse(await readJsonBody(request, 16_384));
    const post = await Post.create({ ...data, rating: data.kind === 'feedback' ? data.rating : undefined, authorId: viewer.id, authorName: viewer.name, status: data.kind === 'feature' ? 'Under review' : 'New' });
    return NextResponse.json({ id: post._id }, { status: 201 });
  } catch (error) { return communityError(error); }
}
