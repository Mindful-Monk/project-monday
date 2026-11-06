import { z } from 'zod';

// Prevent invalid skip values and arbitrarily deep public pagination.
export const galleryPageSchema = z.coerce.number().int().min(1).max(10_000);
export function galleryPage(params: URLSearchParams) {
  return galleryPageSchema.safeParse(params.get('page') ?? '1');
}

export const galleryQuerySchema = z.object({
  page: galleryPageSchema.default(1),
  category: z.string().max(100).default('all'),
  search: z.string().max(200).default(''),
  modelVersion: z.string().max(30).default('all'),
  aspectRatio: z.string().max(20).default('all'),
  includePerson: z.string().max(20).default('all'),
  sortBy: z.enum(['newest', 'oldest']).default('newest'),
});

/** Search is literal text; user-supplied regular expressions must never reach MongoDB. */
export function escapeSearch(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
