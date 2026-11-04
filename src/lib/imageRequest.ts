import { z } from 'zod';
import { validateInlineImage } from './inlineImage';
import { formSchema } from './api/thumbnailGenerateApi';
import { savedGenerationSchema } from './projectValidation';
import { readProjectBody } from './projectRoute';
import { ProjectError } from './projectService';
import { downloadImageUrl } from './safeImageDownload';

export const generationRequestSchema = formSchema.extend({
  modelVersion: savedGenerationSchema.shape.modelVersion,
  aspectRatio: z.enum(['16:9', '9:16', '1:1'], { message: 'Choose 16:9, 9:16 or 1:1 for thumbnail generation.' }),
});
export const editRequestSchema = z.object({
  textPrompt: z.string().trim().min(1, 'Describe the change you want to make.').max(16000, 'Shorten your edit instructions to 16,000 characters or fewer.'),
  images: z.array(z.string()).min(1, 'Upload an image to edit.').max(7, 'Choose up to seven images for an edit.'),
  aspectRatio: savedGenerationSchema.shape.aspectRatio.optional(),
  transparentBackground: z.boolean().optional(), displayTitle: z.string().max(120).optional(),
});

export async function readImageRequest<T extends z.ZodTypeAny>(request: Request, schema: T): Promise<{ data: z.infer<T>; project: unknown }> {
  let body;
  try { body = JSON.parse(new TextDecoder().decode(await readProjectBody(request as Parameters<typeof readProjectBody>[0], 25 * 1024 * 1024))); }
  catch (error) { if (error instanceof ProjectError) throw error; throw new ProjectError('Invalid image request.', 400); }
  const result = schema.safeParse(body?.data);
  if (!result.success) {
    const issue = result.error.issues[0];
    const field = issue?.path[0];
    const message = field === 'modelVersion' ? 'Choose V4, V4 Mini or V3 as your thumbnail model.'
      : field === 'aspectRatio' ? Object.is(schema, generationRequestSchema) ? 'Choose 16:9, 9:16 or 1:1 for thumbnail generation.' : 'Choose an available aspect ratio for this edit.'
      : field === 'videoTitle' ? 'Enter a title, description, script or YouTube link with up to 5,000 characters.'
      : issue?.message || 'Check your image settings and try again.';
    throw new ProjectError(message, 400);
  }
  return { data: result.data, project: body?.project };
}

/** No arbitrary remote fetches or unlimited/undecodable inline image uploads. */
export async function validateInputImages(images: string[]) {
  for (const image of images) {
    if (image.startsWith('https://') || image.startsWith('http://')) {
      try { downloadImageUrl(image); } catch { throw new ProjectError('This image source is not supported. Upload the image to your library first.', 400); }
      continue;
    }
    await validateInlineImage(image);
  }
}
