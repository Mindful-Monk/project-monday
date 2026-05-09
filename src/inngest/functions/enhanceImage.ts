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
    },
    async ({ event, step }) => {
        const { userId, data, cost } = event.data;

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

            // Step 3: Save to database
            await step.run("save-to-database", async () => {
                const newImageData = {
                    userId: new mongoose.Types.ObjectId(userId),
                    url: uploadedUrls.originalImageUrl,
                    compressedUrl: uploadedUrls.compressedImageUrl || undefined,
                    modelVersion: "V1", // Consistent with saveImgToDB logic for thumbnail-enhance
                    isPrivate: true,
                    showInExplore: false,
                };

                const newImage = new GeneratedImage(newImageData);
                await newImage.save();
            });

            // Step 4: Update user credits and release lock
            await step.run("update-user", async () => {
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
                    isProcessing: false,
                    processingStartedAt: null,
                });
            });

            return {
                success: true,
                result: {
                    originalImageUrl: uploadedUrls.originalImageUrl,
                    compressedImageUrl: uploadedUrls.compressedImageUrl,
                },
            };

        } catch (error) {
            // Release lock on error
            await step.run("release-lock-on-error", async () => {
                await User.findByIdAndUpdate(userId, {
                    isProcessing: false,
                    processingStartedAt: null,
                });
            });

            console.error("Image enhancement error in Inngest function:", error);
            throw error;
        }
    }
);
