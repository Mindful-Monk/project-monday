import { ThumbnailProject, ProjectEntry } from '@/models/thumbnailProject.model';
import Job from '@/models/job.model';
import dbConnect from '@/dbConnect/dbConnect';
import { projectIdSchema, projectSubmissionSchema, type ProjectSubmission } from './projectValidation';
import { cleanVideoTitle, workspaceSource } from './thumbnailWorkspace';

export class ProjectError extends Error {
    constructor(message: string, public status = 400) { super(message); }
}
export async function ownedProject(userId: string, id: string) {
    if (!projectIdSchema.safeParse(id).success) throw new ProjectError('Project not found.', 404);
    await dbConnect();
    const project = await ThumbnailProject.findOne({ _id: id, userId }).lean() as any;
    if (!project) throw new ProjectError('Project not found.', 404);
    return project;
}
/** Markup may read only the saved draft source or a completed image in this user's project. */
export async function projectEditSource(userId: string, id: string, expected?: string | null): Promise<string> {
    const project = await ownedProject(userId, id);
    const source = project.draft?.edit?.images?.[0];
    if (expected && expected !== source) {
        const entry = await ProjectEntry.findOne({ projectId: id, userId, status: 'completed', url: expected }).lean() as any;
        if (!entry) throw new ProjectError('The source image changed in another tab. Reopen this project before editing.', 409);
        return entry.url;
    }
    if (typeof source !== 'string') throw new ProjectError('Upload an image first.', 404);
    return source;
}
/** Validate ownership and ancestry before creating a paid job. */
export async function validateProjectSubmission(userId: string, value: unknown): Promise<ProjectSubmission | undefined> {
    if (value === undefined) return;
    const parsed = projectSubmissionSchema.safeParse(value);
    if (!parsed.success) throw new ProjectError('Invalid project settings.');
    const context = parsed.data;
    await ownedProject(userId, context.projectId);
    if (context.parentId) {
        const parent = await ProjectEntry.findOne({ projectId: context.projectId, userId, id: context.parentId }).lean() as any;
        if (!parent) throw new ProjectError('Source image not found in this project.', 404);
        if (parent.status !== 'completed') await syncProjectJob(String(parent.jobId));
        if (!await ProjectEntry.exists({ projectId: context.projectId, userId, id: context.parentId, status: 'completed' })) throw new ProjectError('Wait for the source image to finish.', 409);
    }
    if (await ProjectEntry.exists({ projectId: context.projectId, userId, id: context.entryId })) throw new ProjectError('This request has already been submitted.', 409);
    return context;
}
export async function attachProjectJob(userId: string, context: ProjectSubmission | undefined, jobId: string, input: { type: 'generate' | 'edit'; title: string; aspectRatio: string; editPrompt?: string }) {
    if (!context) return;
    const parent = context.parentId ? await ProjectEntry.findOne({ projectId: context.projectId, userId, id: context.parentId, status: 'completed' }).lean() as any : null;
    if (context.parentId && !parent) throw new ProjectError('Source image not found.', 404);
    const project = await ThumbnailProject.findOneAndUpdate({ _id: context.projectId, userId }, { $inc: { entryCount: 1 } }, { new: true }).lean() as any;
    if (!project) throw new ProjectError('Project not found.', 404);
    const title = cleanVideoTitle(input.type === 'edit' ? input.title : parent?.title || input.title) || (input.type === 'generate' ? 'Generated thumbnail' : 'Edited image');
    await ProjectEntry.create({ projectId: context.projectId, userId, id: context.entryId, jobId, status: 'queued',
        sequence: project.entryCount, ...input, title, generationDraft: context.generationDraft,
        parentId: parent?.id, sourceImage: parent ? workspaceSource(parent) : undefined, aiTitle: input.type === 'edit' ? false : parent?.aiTitle });
    if (project.entryCount === 1) await ThumbnailProject.updateOne({ _id: context.projectId, userId }, { $set: { title } });
}
/** Idempotent server-side persistence, independent of the browser and job TTL. */
export async function syncProjectJob(jobId: string) {
    const entry = await ProjectEntry.findOne({ jobId }).lean() as any;
    if (!entry) return; // Legacy and non-workspace jobs still work.
    const job = await Job.findById(jobId).lean() as any;
    if (!job) {
        await ProjectEntry.updateOne({ _id: entry._id, status: { $in: ['queued', 'processing'] } }, { $set: { status: 'failed', error: 'This request expired. Please try again.' } });
        return;
    }
    const terminal = job.status === 'completed' || job.status === 'failed';
    const update: Record<string, unknown> = { status: job.status };
    if (job.status === 'completed' && job.result?.imageUrl) Object.assign(update, {
        url: job.result.imageUrl, compressedUrl: job.result.compressedUrl || job.result.imageUrl,
        ...(cleanVideoTitle(job.result.videoTitle) ? { title: cleanVideoTitle(job.result.videoTitle), aiTitle: true } : {}), error: null,
    });
    if (job.status === 'failed') update.error = job.error || 'This request failed. Please try again.';
    // A delayed processing/failure notification cannot downgrade a completed entry.
    const changed = await ProjectEntry.updateOne({ _id: entry._id, status: { $ne: 'completed' } }, { $set: update });
    if (terminal && changed.modifiedCount) await ThumbnailProject.updateOne({ _id: entry.projectId, userId: entry.userId }, { $set: {
        updatedAt: new Date(), ...(entry.sequence === 1 && job.status === 'completed' && cleanVideoTitle(job.result?.videoTitle) ? { title: cleanVideoTitle(job.result.videoTitle) } : {}),
    } });
}
export function publicProjectEntry(entry: any) {
    const { id, jobId, sequence, type, status, title, aiTitle, aspectRatio, url, compressedUrl, parentId, sourceImage, generationDraft, editPrompt, error } = entry;
    return { id, jobId: String(jobId), sequence, type, status, title, aiTitle, aspectRatio, url, compressedUrl, parentId, sourceImage, generationDraft, editPrompt, error };
}
