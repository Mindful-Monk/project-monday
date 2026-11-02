import { withGenerationError } from '@/lib/humanizeError';
import { downloadImageUrl, fetchDownloadImage } from '@/lib/safeImageDownload';
import { startJob, ensureJobCredits, completeJob, failJob } from '@/lib/jobService';
import { inngest } from "../client";
import generateGeminiEnhance from "@/lib/(imageEnhance)/generateGeminiEnhance";
import uploadImgToS3 from "@/lib/uploadImgToS3";
import User from "@/models/user.model";
import GeneratedImage from "@/models/generatedImage.model";
import mongoose from "mongoose";

export const enhanceImage = inngest.createFunction(
    {
        id: "enhance-image",
        name: "Enhance Image",
        retries: 2,
        triggers: [{ event: "image.enhance" }],
        onFailure: async ({ error, event }) => {
            try {
                const jobId = (event.data as any).event?.data?.jobId;
                if (jobId) {
                    await failJob(jobId, error || "Image enhancement failed after all retries.");
                }
            } catch (e) {
                console.error("CRITICAL: onFailure handler failed:", e);
            }
        },
    },
    async ({ event, step }) => {
        const { userId, jobId, data } = event.data;

        const started = await step.run("mark-processing", () => startJob(jobId, userId));
        if (started === false) return { success: true };

        try {
            // Step 1: Generate and Upload
            const uploadedUrls = await step.run("enhance-and-upload", () => withGenerationError(async () => {
                // If faceImage is a URL (from S3), fetch it and convert to base64
                let faceImage = data.faceImage;

                if (faceImage && faceImage.startsWith('http')) {
                    const { buffer, contentType } = await fetchDownloadImage(downloadImageUrl(faceImage));
                    faceImage = `data:${contentType};base64,${buffer.toString('base64')}`;
                }

                const bufferImg = await generateGeminiEnhance({
                    data: { ...data, faceImage }
                });

                return await uploadImgToS3({ generatedImg: bufferImg });
            }));

            // Step 2: Save to database
            await step.run("save-to-database", async () => {
                const user = await User.findById(userId);
                const isSubscribed = user && user.subscriptionPlan && user.subscriptionPlan !== 'Free';
                await new GeneratedImage({
                    userId: new mongoose.Types.ObjectId(userId),
                    url: uploadedUrls.originalImageUrl,
                    compressedUrl: uploadedUrls.compressedImageUrl || undefined,
                    modelVersion: "V1",
                    isPrivate: isSubscribed ? true : false,
                    showInExplore: false,
                }).save();
            });

            // Step 3: Confirm the existing reservation (keep the legacy checkpoint ID).
            await step.run("deduct-credits", () => ensureJobCredits(jobId, userId));

            // Step 4: Mark completed
            await step.run("mark-completed", async () => {
                await completeJob(jobId, { imageUrl: uploadedUrls.originalImageUrl, compressedUrl: uploadedUrls.compressedImageUrl });
            });

            return { success: true };

        } catch (error: any) {


            console.error("Image enhancement error in Inngest function:", error);
            throw error;
        }
    }
);
