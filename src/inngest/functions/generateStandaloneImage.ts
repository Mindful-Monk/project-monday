import mongoose from 'mongoose';
import { inngest } from '@/inngest/client';
import { generateOpenRouterImage, imageGenerationSchema, MAX_GENERATED_IMAGE_BYTES } from '@/lib/imageGeneration/openRouterImage';
import { startJob, completeJob, failJob } from '@/lib/jobService';
import { withGenerationError } from '@/lib/humanizeError';
import uploadImgToS3 from '@/lib/uploadImgToS3';
import GeneratedImage from '@/models/generatedImage.model';
import { syncProjectJob } from '@/lib/projectService';

export const generateStandaloneImage = inngest.createFunction({
    id: 'generate-standalone-image',
    name: 'Generate Image',
    retries: 0,
    triggers: [{ event: 'image.generate' }],
    onFailure: async ({ error, event }) => {
        const jobId = event.data.event.data.jobId;
        if (jobId) { await failJob(jobId, error); await syncProjectJob(jobId); }
    },
}, async ({ event, step }) => {
    const { userId, jobId } = event.data;
    const started = await step.run('mark-processing', () => startJob(jobId, userId));
    if (!started) return { success: true };
    try {
        const data = imageGenerationSchema.parse(event.data);
        const urls = await step.run('generate-and-upload-image', () => withGenerationError(async () => {
            const generatedImg = await generateOpenRouterImage(data, event.data.cost);
            return uploadImgToS3({ generatedImg, userId, maxFileSize: MAX_GENERATED_IMAGE_BYTES, preserveOriginal: data.resolution === '2K' || data.resolution === '4K' });
        }));
        // A stable ID makes a replay of this database checkpoint idempotent.
        await step.run('save-image', () => GeneratedImage.updateOne({ _id: new mongoose.Types.ObjectId(jobId) }, { $setOnInsert: {
            userId: new mongoose.Types.ObjectId(userId), url: urls.originalImageUrl, compressedUrl: urls.compressedImageUrl,
            videoTitle: data.prompt.slice(0, 120), customInstruction: [data.prompt, data.instructions].filter(Boolean).join('\n\n'),
            modelVersion: data.model, aspectRatio: data.aspectRatio, isPrivate: true, showInExplore: false,
        } }, { upsert: true }).exec());
        await step.run('mark-completed', async () => {
            await completeJob(jobId, { imageUrl: urls.originalImageUrl, compressedUrl: urls.compressedImageUrl });
            await syncProjectJob(jobId);
        });
        return { success: true };
    } catch (error) {
        await step.run('mark-failed', async () => { await failJob(jobId, error); await syncProjectJob(jobId); });
        throw error;
    }
});
