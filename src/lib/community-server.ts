import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import dbConnect from '@/dbConnect/dbConnect';
import User from '@/models/user.model';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import mongoose from 'mongoose';
import { RequestBodyError } from './requestBody';

export async function communityViewer() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  await dbConnect();
  const user = await User.findById(session.user.id).select('name isSuperUser');
  return user ? { id: user._id.toString(), name: user.name || 'Community member', admin: Boolean(user.isSuperUser) } : null;
}
// Never expose voter IDs, author IDs, or private account data to the client.
export const publicPostProjection = (viewerId?: string, detail = false) => ({
  kind: 1, title: 1, description: 1, category: 1, rating: 1, authorName: 1,
  status: 1, progress: 1, adminNote: 1, createdAt: 1,
  voteCount: { $size: '$voters' },
  hasVoted: { $in: [viewerId ? new mongoose.Types.ObjectId(viewerId) : null, '$voters'] },
  commentCount: { $size: '$comments' },
  ...(detail ? { comments: { $map: { input: '$comments', as: 'comment', in: { _id: '$$comment._id', authorName: '$$comment.authorName', body: '$$comment.body', isAdmin: '$$comment.isAdmin', createdAt: '$$comment.createdAt' } } } } : {}),
});
export function communityError(error: unknown) {
  if (error instanceof RequestBodyError) return NextResponse.json({ message: error.message }, { status: error.status });
  if (error instanceof ZodError) return NextResponse.json({ message: error.issues[0].message }, { status: 400 });
  if (error instanceof SyntaxError) return NextResponse.json({ message: 'Invalid request body.' }, { status: 400 });
  console.error('Community request failed:', error);
  return NextResponse.json({ message: 'Unable to save or load community data. Please try again.' }, { status: 500 });
}
