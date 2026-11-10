import { NextRequest } from 'next/server';
import { ThumbnailProject, ProjectEntry } from '@/models/thumbnailProject.model';
import { ownedProject, ProjectError, publicProjectEntry, syncProjectJob } from '@/lib/projectService';
import { projectUser, projectJson, projectRouteError, readProjectBody } from '@/lib/projectRoute';
import { entryIdSchema, projectDraftSchema } from '@/lib/projectValidation';
import { z } from 'zod';

type Context = { params: Promise<{ projectId: string }> };
export async function GET(request: NextRequest, context: Context) {
    try {
        const userId = await projectUser(request);
        const { projectId } = await context.params;
        let project = await ownedProject(userId, projectId);
        const beforeValue = request.nextUrl.searchParams.get('before');
        if (beforeValue !== null && !/^[1-9]\d{0,9}$/.test(beforeValue)) throw new ProjectError('Invalid thread cursor.');
        const watch = request.nextUrl.searchParams.get('watch')?.split(',').filter(Boolean) || [];
        if (!z.array(entryIdSchema).max(20).safeParse(watch).success) throw new ProjectError('Invalid watched results.');
        // Reconcile missed worker notifications before serializing; there are only a few active jobs.
        const active = await ProjectEntry.find({ projectId, userId, status: { $in: ['queued', 'processing'] } }).select('jobId id').limit(20).lean() as any[];
        await Promise.all(active.map(row => syncProjectJob(String(row.jobId))));
        if (active.length) project = await ownedProject(userId, projectId);
        const rows = await ProjectEntry.find({ projectId, userId, ...(beforeValue ? { sequence: { $lt: Number(beforeValue) } } : {}) }).sort({ sequence: -1 }).limit(21).lean() as any[];
        const watchedIds = [...new Set([...watch, ...active.map(entry => entry.id)])];
        const watched = watchedIds.length ? await ProjectEntry.find({ projectId, userId, id: { $in: watchedIds } }).lean() as any[] : [];
        const entries = [...new Map([...rows.slice(0, 20), ...watched].map(entry => [entry.id, entry])).values()].sort((a, b) => a.sequence - b.sequence);
        return projectJson({ project: { id: projectId, title: project.title, draft: project.draft, draftRevision: project.draftRevision, kind: project.kind || 'thumbnail' },
            entries: entries.map(publicProjectEntry), nextCursor: rows.length > 20 ? rows[19].sequence : null });
    } catch (error) { return projectRouteError(error); }
}
export async function PATCH(request: NextRequest, context: Context) {
    try {
        const userId = await projectUser(request, true);
        const { projectId } = await context.params;
        await ownedProject(userId, projectId);
        const body = new TextDecoder().decode(await readProjectBody(request, 131072));
        const parsed = z.object({ draft: projectDraftSchema, revision: z.number().int().nonnegative(), saveId: z.string().uuid().optional() }).safeParse(JSON.parse(body));
        if (!parsed.success) throw new ProjectError('Invalid project draft.');
        let updated = await ThumbnailProject.findOneAndUpdate({ _id: projectId, userId, draftRevision: parsed.data.revision }, { $set: { draft: parsed.data.draft, draftSaveId: parsed.data.saveId || null }, $inc: { draftRevision: 1 } }, { new: true }).select('draftRevision').lean() as any;
        // A lost HTTP response must not turn a successful save into a permanent conflict.
        if (!updated && parsed.data.saveId) updated = await ThumbnailProject.findOne({ _id: projectId, userId, draftSaveId: parsed.data.saveId }).select('draftRevision').lean();
        if (!updated) throw new ProjectError('This project was changed in another tab. Reopen it before continuing.', 409);
        return projectJson({ draftRevision: updated.draftRevision });
    } catch (error) { return projectRouteError(error); }
}
