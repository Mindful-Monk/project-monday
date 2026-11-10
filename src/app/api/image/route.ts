import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import { inngest } from '@/inngest/client';
import { currentImageModel } from '@/lib/imageGeneration/modelCatalog';
import { imageGenerationSchema } from '@/lib/imageGeneration/openRouterImage';
import { createJob, failJob, JobValidationError } from '@/lib/jobService';
import { readJsonBody, RequestBodyError } from '@/lib/requestBody';
import { z } from 'zod';
import { attachProjectJob, ownedProject, validateProjectSubmission, syncProjectJob, ProjectError } from '@/lib/projectService';
import { ownedUploadUrls } from '@/lib/uploadService';
import { getImageCreditCost, isSupportedImageQuality, isSupportedImageResolution } from '@/lib/imageModels';
import { creditAmountSchema } from '@/lib/creditValidation';
import { sameCredits } from '@/lib/credits';

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
const submissionSchema = imageGenerationSchema.extend({ project: z.unknown().optional(), expectedCredits: creditAmountSchema });

export async function POST(request: NextRequest) {
    let jobId: string | undefined;
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) return json({ message: 'Sign in again to generate an image.' }, 401);
        if (request.headers.get('origin') !== process.env.NEXT_PUBLIC_API_URL) return json({ message: 'Refresh this page and try again.' }, 403);
        const parsed = submissionSchema.safeParse(await readJsonBody(request, 64 * 1024));
        if (!parsed.success) return json({ message: parsed.error.issues[0]?.message || 'Check your image settings.' }, 400);
        if (!process.env.OPENROUTER_API_KEY) return json({ message: 'Image generation is temporarily unavailable. Please try again later.' }, 503);
        const { project: submittedProject, expectedCredits, ...data } = parsed.data;
        const model = await currentImageModel(data.model);
        if (!model || model.unavailableReason || model.credits === null) throw new ProjectError('Choose an available image model.');
        if (!isSupportedImageQuality(model, data.quality)) throw new ProjectError('Choose a quality supported by this model.');
        if (!isSupportedImageResolution(model, data.resolution)) throw new ProjectError('Choose a resolution supported by this model.');
        data.quality ??= model.quality;
        data.resolution ??= model.resolution;
        const cost = getImageCreditCost(model, data.quality, data.resolution);
        if (!sameCredits(cost, expectedCredits)) throw new ProjectError('The model price changed. Reload this page and review its credit cost before generating.', 409);
        if (model.supportsAspectRatio && !model.aspectRatios.includes(data.aspectRatio)) throw new ProjectError('Choose an aspect ratio supported by this model.');
        if ((data.referenceImages?.length || 0) < model.minReferences || (data.referenceImages?.length || 0) > model.maxReferences) throw new ProjectError(`Choose between ${model.minReferences} and ${model.maxReferences} attached images for this model.`);
        const project = await validateProjectSubmission(session.user.id, submittedProject);
        if (project?.generationDraft) { project.generationDraft.quality = data.quality; project.generationDraft.resolution = data.resolution; project.generationDraft.imageCredits = cost; }
        if (project && (await ownedProject(session.user.id, project.projectId)).kind !== 'image') throw new ProjectError('Choose an image project for this generation.');
        await ownedUploadUrls(session.user.id, data.referenceImages || []);
        const { job } = await createJob(session.user.id, 'generate', cost, { allowFree: cost === 0 });
        jobId = job._id.toString();
        await attachProjectJob(session.user.id, project, jobId!, { type: 'generate', title: data.prompt, aspectRatio: data.aspectRatio });
        await inngest.send({ name: 'image.generate', data: { userId: session.user.id, jobId, cost, ...data } });
        return json({ jobId }, 202);
    } catch (error) {
        if (jobId) { await failJob(jobId, 'Could not start image generation. Please try again.'); await syncProjectJob(jobId); }
        if (error instanceof ProjectError) return json({ message: error.message }, error.status);
        if (error instanceof RequestBodyError) return json({ message: error.message }, error.status);
        if (error instanceof JobValidationError) return json({ message: error.message }, error.statusCode);
        return json({ message: 'Could not start image generation. Please try again.' }, 500);
    }
}
