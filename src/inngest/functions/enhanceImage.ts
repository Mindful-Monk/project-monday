import { inngest } from "../client";
import generateGeminiEnhance from "@/lib/(imageEnhance)/generateGeminiEnhance";
import uploadImgToS3 from "@/lib/uploadImgToS3";
import User from "@/models/user.model";
import Job from "@/models/job.model";
import GeneratedImage from "@/models/generatedImage.model";
import mongoose from "mongoose";
import { humanizeErrorAsync } from "@/lib/humanizeError";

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
                    await Job.findByIdAndUpdate(jobId, {
                        status: "failed",
                        error: await humanizeErrorAsync(error?.message || "Image enhancement failed after all retries."),
                        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                    });
                }
            } catch (e) {
                console.error("CRITICAL: onFailure handler failed:", e);
            }
        },
    },
    async ({ event, step }) => {
        const { userId, jobId, data, cost } = event.data;

        await step.run("mark-processing", async () => {
            await Job.findByIdAndUpdate(jobId, { status: "processing" });
        });

        try {
            // Step 1: Generate and Upload
            const uploadedUrls = await step.run("enhance-and-upload", async () => {
                // If faceImage is a URL (from S3), fetch it and convert to base64
                let faceImage = data.faceImage;

                if (faceImage && faceImage.startsWith('http')) {
                    const imageResponse = await fetch(faceImage);
                    if (!imageResponse.ok) {
                        throw new Error(`Failed to fetch face image from ${faceImage}`);
                    }
                    const arrayBuffer = await imageResponse.arrayBuffer();
                    const buffer = Buffer.from(arrayBuffer);
                    faceImage = `data:${imageResponse.headers.get('content-type') || 'image/png'};base64,${buffer.toString('base64')}`;
                }

                const bufferImg = await generateGeminiEnhance({
                    data: { ...data, faceImage }
                });

                return await uploadImgToS3({ generatedImg: bufferImg });
            });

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

            // Step 3: Deduct credits
            await step.run("deduct-credits", async () => {
                const user = await User.findById(userId);
                if (!user) throw new Error("User not found during credit deduction");

                let subCredits = user.subscriptionCredits || 0;
                let credits = user.credits || 0;
                let remainingCost = cost;

                if (subCredits >= remainingCost) {
                    subCredits -= remainingCost;
                    remainingCost = 0;
                } else {
                    remainingCost -= subCredits;
                    subCredits = 0;
                    credits -= remainingCost;
                }

                await User.findByIdAndUpdate(userId, {
                    subscriptionCredits: subCredits,
                    credits: credits,
                });
            });

            // Step 4: Mark completed
            await step.run("mark-completed", async () => {
                await Job.findByIdAndUpdate(jobId, {
                    status: "completed",
                    result: {
                        imageUrl: uploadedUrls.originalImageUrl,
                        compressedUrl: uploadedUrls.compressedImageUrl,
                    },
                    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                });
            });

            return { success: true };

        } catch (error: any) {
            await step.run("mark-failed", async () => {
                const errorMessage = await humanizeErrorAsync(error?.message || "Image enhancement failed. Please try again.");
                await Job.findByIdAndUpdate(jobId, {
                    status: "failed",
                    error: errorMessage,
                    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                });
            });

            console.error("Image enhancement error in Inngest function:", error);
            throw error;
        }
    }
);
