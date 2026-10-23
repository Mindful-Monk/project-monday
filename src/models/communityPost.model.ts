import mongoose, { Schema } from 'mongoose';
import { categories, featureStatuses, feedbackStatuses } from '@/lib/community';

const commentSchema = new Schema({
  authorId: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  authorName: { type: String, required: true },
  body: { type: String, required: true, maxlength: 2000 },
  isAdmin: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});
const communityPostSchema = new Schema({
  kind: { type: String, enum: ['feature', 'feedback'], required: true },
  title: { type: String, required: true, maxlength: 120 },
  description: { type: String, required: true, maxlength: 5000 },
  category: { type: String, enum: categories, required: true },
  rating: { type: Number, min: 1, max: 5 },
  authorId: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  authorName: { type: String, required: true },
  status: { type: String, enum: [...featureStatuses, ...feedbackStatuses], required: true },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  adminNote: { type: String, default: '', maxlength: 2000 },
  voters: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  comments: [commentSchema],
}, { timestamps: true });
communityPostSchema.index({ kind: 1, createdAt: -1 });
communityPostSchema.index({ kind: 1, authorId: 1, createdAt: -1 });
export default mongoose.models.CommunityPost || mongoose.model('CommunityPost', communityPostSchema);
