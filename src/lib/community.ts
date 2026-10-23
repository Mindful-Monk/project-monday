import { z } from 'zod';

export const featureStatuses = ['Under review', 'Planned', 'In progress', 'Completed', 'Declined'] as const;
export const feedbackStatuses = ['New', 'Reviewed', 'Resolved'] as const;
export const categories = ['General', 'Thumbnail generation', 'Image editing', 'Styles', 'Billing', 'Other'] as const;
export const submissionSchema = z.object({
  kind: z.enum(['feature', 'feedback']),
  title: z.string().trim().min(5, 'Use at least 5 characters for the title.').max(120),
  description: z.string().trim().min(10, 'Please include at least 10 characters of detail.').max(5000),
  category: z.enum(categories),
  rating: z.number().int().min(1).max(5).optional(),
}).superRefine((data, ctx) => {
  if (data.kind === 'feedback' && !data.rating) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Choose a site rating from 1 to 5.', path: ['rating'] });
});
export const actionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('vote'), voted: z.boolean() }),
  z.object({ action: z.literal('comment'), body: z.string().trim().min(1).max(2000) }),
  z.object({ action: z.literal('deleteComment'), commentId: z.string().regex(/^[a-f\d]{24}$/i) }),
  z.object({ action: z.literal('edit'), title: z.string().trim().min(5).max(120), description: z.string().trim().min(10).max(5000), category: z.enum(categories), status: z.string(), progress: z.number().int().min(0).max(100), adminNote: z.string().trim().max(2000) }),
]);
export type CommunityComment = { _id: string; authorName: string; body: string; isAdmin: boolean; createdAt: string };
export type CommunityPost = { _id: string; kind: 'feature' | 'feedback'; title: string; description: string; category: string; rating?: number; authorName: string; status: string; progress: number; adminNote: string; voteCount: number; hasVoted: boolean; commentCount: number; comments?: CommunityComment[]; createdAt: string };
