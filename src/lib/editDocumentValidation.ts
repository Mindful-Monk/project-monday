import { z } from 'zod';
import { MAX_EDIT_ELEMENTS, MAX_EDIT_POINTS, MIN_EDIT_BRUSH_SIZE, MAX_EDIT_BRUSH_SIZE } from './editDocument';
const point = z.tuple([z.number().finite().min(0).max(1), z.number().finite().min(0).max(1)]);
const base = { id: z.string().uuid(), color: z.string().regex(/^#[\da-f]{6}$/i), size: z.number().finite().min(.001).max(.12) };
export const editDocumentSchema = z.object({
    removeBackground: z.boolean(),
    resize: z.boolean().optional(),
    brushSize: z.number().finite().min(MIN_EDIT_BRUSH_SIZE).max(MAX_EDIT_BRUSH_SIZE).optional(),
    elements: z.array(z.discriminatedUnion('kind', [
        z.object({ ...base, kind: z.enum(['draw', 'erase']), size: z.number().finite().min(.001).max(MAX_EDIT_BRUSH_SIZE), points: z.array(point).min(1).max(MAX_EDIT_POINTS) }),
        z.object({ ...base, kind: z.enum(['rectangle', 'ellipse', 'arrow']), start: point, end: point }),
        z.object({ ...base, kind: z.literal('text'), point, text: z.string().max(160) }),
        z.object({ ...base, kind: z.literal('comment'), point, text: z.string().max(240) }),
    ])).max(MAX_EDIT_ELEMENTS),
});
