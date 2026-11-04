import dbConnect from '@/dbConnect/dbConnect';
import { readJsonBody } from '@/lib/requestBody';
import { assertRequestOrigin } from '@/lib/requestOrigin';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Post from '@/models/communityPost.model';
import { actionSchema, featureStatuses, feedbackStatuses } from '@/lib/community';
import { communityViewer, communityError, publicPostProjection } from '@/lib/community-server';

type Context = { params: Promise<{ id: string }> };
const missing = () => NextResponse.json({ message: 'Post not found.' }, { status: 404 });
async function access(context: Context, requireUser = false) {
  const { id } = await context.params;
  const viewer = await communityViewer();
  if (requireUser && !viewer) return { viewer, post: null };
  if (!/^[a-f\d]{24}$/i.test(id)) return { viewer, post: null };
  await dbConnect();
  const post = await Post.findById(id).select('kind authorId');
  if (post?.kind === 'feedback' && !viewer?.admin && post.authorId.toString() !== viewer?.id) return { viewer, post: null };
  return { viewer, post };
}
export async function GET(_request: Request, context: Context) {
  try {
    const { viewer, post } = await access(context);
    if (!post) return missing();
    const [result] = await Post.aggregate([{ $match: { _id: post._id } }, { $project: publicPostProjection(viewer?.id, true) }]);
    return NextResponse.json(result, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) { return communityError(error); }
}
export async function PATCH(request: Request, context: Context) {
  try {
    const { viewer, post } = await access(context, true);
    if (!viewer) return NextResponse.json({ message: 'Sign in to participate.' }, { status: 401 });
    if (!post) return missing();
    assertRequestOrigin(request);
    const data = actionSchema.parse(await readJsonBody(request, 16_384));
    let result;
    if (data.action === 'vote') {
      if (post.kind !== 'feature') return NextResponse.json({ message: 'Only feature requests can be voted on.' }, { status: 400 });
      // Desired-state updates are atomic and safe to retry; each user gets one vote.
      result = await Post.updateOne({ _id: post._id }, data.voted ? { $addToSet: { voters: new mongoose.Types.ObjectId(viewer.id) } } : { $pull: { voters: new mongoose.Types.ObjectId(viewer.id) } });
    } else if (data.action === 'comment') {
      result = await Post.updateOne({ _id: post._id, 'comments.199': { $exists: false } }, { $push: { comments: { authorId: viewer.id, authorName: viewer.name, isAdmin: viewer.admin, body: data.body } } });
      if (!result.matchedCount) return NextResponse.json({ message: 'This conversation is full or was removed. Please contact support.' }, { status: 409 });
    } else {
      if (!viewer.admin) return NextResponse.json({ message: 'Administrator access required.' }, { status: 403 });
      if (data.action === 'deleteComment') result = await Post.updateOne({ _id: post._id }, { $pull: { comments: { _id: new mongoose.Types.ObjectId(data.commentId) } } });
      else {
        const statuses: readonly string[] = post.kind === 'feature' ? featureStatuses : feedbackStatuses;
        if (!statuses.includes(data.status)) return NextResponse.json({ message: 'Invalid status for this post.' }, { status: 400 });
        const { action: _action, ...changes } = data;
        result = await Post.updateOne({ _id: post._id }, { $set: { ...changes, progress: post.kind === 'feedback' ? 0 : data.status === 'Completed' ? 100 : data.status === 'In progress' ? Math.min(99, data.progress) : 0 } }, { runValidators: true });
      }
    }
    if (!result.matchedCount) return missing();
    return NextResponse.json({ success: true });
  } catch (error) { return communityError(error); }
}
export async function DELETE(request: Request, context: Context) {
  try {
    const { viewer, post } = await access(context, true);
    if (!viewer?.admin) return NextResponse.json({ message: 'Administrator access required.' }, { status: 403 });
    if (!post) return missing();
    assertRequestOrigin(request);
    await Post.deleteOne({ _id: post._id });
    return NextResponse.json({ success: true });
  } catch (error) { return communityError(error); }
}
