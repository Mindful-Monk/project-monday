import { NextRequest } from 'next/server';
import { ThumbnailProject } from '@/models/thumbnailProject.model';
import dbConnect from '@/dbConnect/dbConnect';
import { projectUser, projectJson, projectRouteError, readProjectBody } from '@/lib/projectRoute';
import { ProjectError } from '@/lib/projectService';
import { cleanVideoTitle } from '@/lib/thumbnailWorkspace';
import { z } from 'zod';

export async function GET(request: NextRequest) {
    try {
        const userId = await projectUser(request);
        await dbConnect();
        const cursor = request.nextUrl.searchParams.get('before');
        let older = {};
        if (cursor) {
            const [date, id] = cursor.split('_');
            if (!/^\d{13}$/.test(date || '') || !/^[a-f\d]{24}$/i.test(id || '') || !Number.isFinite(new Date(Number(date)).getTime())) throw new ProjectError('Invalid history cursor.');
            const updatedAt = new Date(Number(date));
            older = { $or: [{ updatedAt: { $lt: updatedAt } }, { updatedAt, _id: { $lt: id } }] };
        }
        const rows = await ThumbnailProject.find({ userId, ...older }).select('title updatedAt entryCount kind').sort({ updatedAt: -1, _id: -1 }).limit(21).lean() as any[];
        const projects = rows.slice(0, 20).map(row => ({ id: String(row._id), title: row.title, updatedAt: row.updatedAt, entryCount: row.entryCount, kind: row.kind || 'thumbnail' }));
        const last = rows[19];
        return projectJson({ projects, nextCursor: rows.length > 20 ? `${new Date(last.updatedAt).getTime()}_${last._id}` : null });
    } catch (error) { return projectRouteError(error); }
}
export async function POST(request: NextRequest) {
    try {
        const userId = await projectUser(request, true);
        const parsed = z.object({ title: z.string().max(120).optional(), clientId: z.string().uuid().optional(), kind: z.enum(['thumbnail', 'image']).default('thumbnail') }).safeParse(JSON.parse(new TextDecoder().decode(await readProjectBody(request, 2048))));
        if (!parsed.success) throw new ProjectError('Invalid project title.');
        await dbConnect();
        await ThumbnailProject.init();
        const { clientId } = parsed.data;
        const existing = () => ThumbnailProject.findOne({ userId, clientId }).select('_id draftRevision').lean() as Promise<any>;
        let project = clientId ? await existing() : null;
        if (!project) {
            try { project = await ThumbnailProject.create({ userId, ...(clientId ? { clientId } : {}), kind: parsed.data.kind, title: cleanVideoTitle(parsed.data.title) || 'Untitled project' }); }
            catch (error: any) {
                if (error?.code !== 11000 || !clientId) throw error;
                project = await existing();
                if (!project) throw error;
            }
        }
        return projectJson({ id: String(project._id), draftRevision: project.draftRevision || 0 }, 201);
    } catch (error) { return projectRouteError(error); }
}
