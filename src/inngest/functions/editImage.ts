import { inngest } from "../client";
import uploadImgToS3 from "@/lib/uploadImgToS3";
import User from "@/models/user.model";
import GeneratedImage from "@/models/generatedImage.model";
import mongoose from "mongoose";
import { GoogleGenAI, Modality } from "@google/genai";

const MAX_IMAGES = 7;
const MAX_SIZE_MB = 10;

export const editImage = inngest.createFunction(
    {
        id: "edit-image",
        name: "Edit Image",
        retries: 2,
    },
    { event: "image.edit" },
    async ({ event, step }) => {
        const { userId, data, cost } = event.data;

        try {
            // Step 1: Generate and Upload
            const uploadedUrls = await step.run("edit-and-upload", async () => {
                const prompt = data.textPrompt;
                const imageUrls: string[] = data.images || [];
                const aspectRatio = data.aspectRatio;

                // Validate image count
                if (imageUrls.length > MAX_IMAGES) {
                    throw new Error(`You can only upload up to ${MAX_IMAGES} images.`);
                }

                // Prepare image parts
                const imageParts: any[] = [{ text: prompt }];

                // Fetch images from URLs and convert to base64
                for (const imgUrl of imageUrls) {
                    // Fetch image from URL
                    const imageResponse = await fetch(imgUrl);
                    if (!imageResponse.ok) {
                        throw new Error(`Failed to fetch image from ${imgUrl}`);
                    }
                    const arrayBuffer = await imageResponse.arrayBuffer();
                    const buffer = Buffer.from(arrayBuffer);

                    // Check size (bytes → MB)
                    const sizeMB = buffer.length / (1024 * 1024);
                    if (sizeMB > MAX_SIZE_MB) {
                        throw new Error(`Each image must be less than ${MAX_SIZE_MB}MB.`);
                    }

                    // Convert to base64
                    const base64Data = buffer.toString('base64');

                    imageParts.push({
                        inlineData: { mimeType: "image/png", data: base64Data },
                    });
                }

                // Generate content with Vertex AI
                const project = process.env.GOOGLE_CLOUD_PROJECT_ID || 'gen-lang-client-0944058757';
                const location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';

                const client = new GoogleGenAI({
                    vertexai: true,
                    project: project,
                    location: location,
                });

                const groundingTool = {
                    googleSearch: {},
                };

                const response = await client.models.generateContent({
                    model: "gemini-3-pro-image-preview",
                    contents: [
                        {
                            role: "user",
                            parts: imageParts,
                        },
                    ],
                    config: {
                        responseModalities: [Modality.TEXT, Modality.IMAGE],
                        tools: [groundingTool],
                        imageConfig: {
                            aspectRatio: aspectRatio,
                            imageSize: "2K",
                        },
                    }
                });

                let generatedImg: Buffer | null = null;

                if (response && response.candidates && response.candidates.length > 0) {
                    const candidate = response.candidates[0];
                    if (candidate.content && candidate.content.parts) {
                        for (const part of candidate.content.parts) {
                            if (part.inlineData && part.inlineData.data) {
                                generatedImg = Buffer.from(part.inlineData.data, 'base64');
                                break;
                            }
                        }
                    }
                }

                if (!generatedImg) {
                    throw new Error("No image returned from Vertex AI");
                }

                // Upload to S3
                return await uploadImgToS3({ generatedImg });
            });

            // Step 2: Save to database
            await step.run("save-to-database", async () => {
                const newImageData = {
                    userId: new mongoose.Types.ObjectId(userId),
                    url: uploadedUrls.originalImageUrl,
                    compressedUrl: uploadedUrls.compressedImageUrl || undefined,
                    modelVersion: "V3", // Using V3 for image editing
                    isPrivate: true,
                    showInExplore: false,
                };

                const newImage = new GeneratedImage(newImageData);
                await newImage.save();
            });

            // Step 3: Update user credits and release lock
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

            console.error("Image editing error in Inngest function:", error);
            throw error;
        }
    }
);
