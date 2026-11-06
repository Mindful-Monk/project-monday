import { startJob, ensureJobCredits, completeJob, failJob } from '@/lib/jobService';
import { syncProjectJob } from '@/lib/projectService';
import { inngest } from "../client";
import uploadImgToS3 from "@/lib/uploadImgToS3";
import GeneratedImage from "@/models/generatedImage.model";
import mongoose from "mongoose";
import { generatePrompt } from "@/lib/(imageGen)/generatePrompt";
import sendSeg from "@/lib/(imageGen)/sendSeg";
import sendGemini from "@/lib/(imageGenV3)/sendGemini";
import sendGeminiFace from "@/lib/(imageGenV3)/sendGeminiFace";
import { generateOpenRouterImage, generateOpenRouterImageWithFaces } from "@/lib/(imageGenV3)/sendOpenRouter";
import { createPromptForGemini } from "@/lib/(imageGenV3)/createPromptForGemini";
import axios from "axios";
import { generateThumbnailMetadata } from "@/lib/(imageGenV3)/generateCategory";
import { generationError, withGenerationError } from "@/lib/humanizeError";
import sendGptFaceV4 from "@/lib/(imageGenV4)/sendGptFaceV4";
import sendGptV4 from "@/lib/(imageGenV4)/sendGptV4";
import { generatePromptV4Claude } from "@/lib/(imageGenV4)/generatePromptV4Claude";
import sendGptFaceV4_mini from "@/lib/(imageGenV4_mini)/sendGptFaceV4_mini";
import { generatePromptV4_mini } from "@/lib/(imageGenV4_mini)/generatePromptV4_mini";

export const generateThumbnail = inngest.createFunction(
    {
        id: "generate-thumbnail",
        name: "Generate Thumbnail",
        retries: 0,
        triggers: [{ event: "thumbnail.generate" }],
        onFailure: async ({ error, event }) => {
            // Guaranteed to run after all retries are exhausted
            // event.data.event is the original event payload
            try {
                const jobId = (event.data as any).event?.data?.jobId;
                if (jobId) {
                    await failJob(jobId, error || "Image generation failed after all retries.");
                    await syncProjectJob(jobId);
                }
            } catch (e) {
                console.error("CRITICAL: onFailure handler failed:", e);
            }
        },
    },
    async ({ event, step }) => {
        const { userId, jobId, data } = event.data;
        const hasFaceImages = !!(data.data.faceImages && data.data.faceImages.length > 0);
        const hasReferenceImages = !!(data.data.referenceImages && data.data.referenceImages.length > 0);
        const modelVersion = data.data.modelVersion;

        // Validate face image limits per model
        if ((modelVersion === 'V3' || modelVersion === 'V4') && hasFaceImages && data.data.faceImages.length > 7) {
            throw new Error(`${modelVersion} model supports maximum 7 face images`);
        }

        // Mark job as processing
        const started = await step.run("mark-processing", () => startJob(jobId, userId));
        if (started === false) return { success: true };

        try {
            // Step 1: Generate prompt
            const promptResult = await step.run(`generate-prompt-${modelVersion}`, () => withGenerationError(async () => {
                let res;
                if (modelVersion === "V3") {
                    return {
                        prompt: "",
                        ...await generateThumbnailMetadata(data),
                    }
                } else if (modelVersion === "V4") {
                    res = await generatePromptV4Claude(data);
                } else if (modelVersion === "V4_mini") {
                    res = await generatePromptV4_mini(data);
                } else {
                    throw new Error(`Invalid model version: ${modelVersion}`);
                }
                return {
                    prompt: res.prompt,
                    category: res.category,
                    videoTitle: res.videoTitle,
                }
            }));

            // Step 2: Generate, process, and upload thumbnail
            const uploadedUrls = await step.run("generate-and-upload-thumbnail", () => withGenerationError(async () => {
                // Generate image
                let bufferImg;
                if (modelVersion === "V4") {
                    bufferImg = await sendGptFaceV4(data, promptResult.prompt);
                }
                else if (modelVersion === "V4_mini") {
                    bufferImg = await sendGptFaceV4_mini(data, promptResult.prompt);
                } else if (hasFaceImages && modelVersion != "V4") {
                    if (modelVersion === "V3") {
                        try {
                            bufferImg = await sendGeminiFace(data);
                        } catch (error: any) {
                            if (!generationError(error).canRetry) throw error;
                            console.warn("Vertex AI face generation failed, attempting fallback to OpenRouter...", error.message);
                            if (!process.env.OPENROUTER_API_KEY) {
                                throw new Error(`Vertex AI failed: ${error.message}. Fallback failed: OPENROUTER_API_KEY not set.`);
                            }
                            try {
                                const prompt = await createPromptForGemini(data);
                                const imageUrls = await generateOpenRouterImageWithFaces(prompt, data.data.faceImages);
                                if (imageUrls && imageUrls.length > 0) {
                                    const imageUrl = imageUrls[0];
                                    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
                                    bufferImg = Buffer.from(response.data);
                                } else {
                                    throw new Error("OpenRouter fallback returned no images.");
                                }
                            } catch (fallbackError: any) {
                                throw new Error(`Vertex AI failed: ${error.message} || Fallback failed: ${fallbackError.message}`);
                            }
                        }
                    } else {
                        throw new Error(`Invalid model version: ${modelVersion}`);
                    }
                } else {
                    if (modelVersion === "V3") {
                        try {
                            bufferImg = await sendGemini(data);
                        } catch (error: any) {
                            if (!generationError(error).canRetry) throw error;
                            console.warn("Vertex AI generation failed, attempting fallback to OpenRouter...", error.message);
                            if (!process.env.OPENROUTER_API_KEY) {
                                throw new Error(`Vertex AI failed: ${error.message}. Fallback failed: OPENROUTER_API_KEY not set.`);
                            }
                            try {
                                const prompt = await createPromptForGemini(data);
                                const imageUrls = await generateOpenRouterImage(prompt);
                                if (imageUrls && imageUrls.length > 0) {
                                    const imageUrl = imageUrls[0];
                                    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
                                    bufferImg = Buffer.from(response.data);
                                } else {
                                    throw new Error("OpenRouter fallback returned no images.");
                                }
                            } catch (fallbackError: any) {
                                throw new Error(`Vertex AI failed: ${error.message} || Fallback failed: ${fallbackError.message}`);
                            }
                        }
                    } else if (modelVersion === "V4") {
                        bufferImg = await sendGptV4(data, promptResult.prompt);
                    } else {
                        throw new Error(`Invalid model version: ${modelVersion}`);
                    }
                }

                // Validate bufferImg before proceeding
                if (!bufferImg || !Buffer.isBuffer(bufferImg)) {
                    console.error('Invalid buffer image:', {
                        hasFaceImages,
                        modelVersion,
                        bufferImgType: typeof bufferImg,
                        isBuffer: Buffer.isBuffer(bufferImg)
                    });
                    throw new Error(`Image generation failed: received invalid buffer (${typeof bufferImg})`);
                }

                const generatedImg = bufferImg;

                // Upload to S3
                return await uploadImgToS3({ generatedImg });
            }));

            // Step 3: Save to database
            await step.run("save-to-database", async () => {
                const imageData = data.data;
                const newImageData = {
                    userId: new mongoose.Types.ObjectId(userId),
                    url: uploadedUrls.originalImageUrl,
                    compressedUrl: uploadedUrls.compressedImageUrl || undefined,
                    videoTitle: imageData.videoTitle || undefined,
                    suggestedVideoTitle: promptResult.videoTitle || undefined,
                    isTextOnThumbnail: imageData.includeText?.toString() || undefined,
                    textOnThumbnail: imageData.textOnThumbnail || undefined,
                    includePerson: imageData.includePerson?.toString() || undefined,
                    style: imageData.style || undefined,
                    aspectRatio: imageData.aspectRatio || undefined,
                    customInstruction: imageData.customInstructions || undefined,
                    modelVersion: imageData.modelVersion || "V4",
                    isPrivate: true,
                    showInExplore: false,
                    category: ["all", ...(promptResult.category ?? [])],
                };

                // Remove undefined values
                Object.keys(newImageData).forEach(key => {
                    if (newImageData[key as keyof typeof newImageData] === undefined) {
                        delete newImageData[key as keyof typeof newImageData];
                    }
                });

                const newImage = new GeneratedImage(newImageData);
                await newImage.save();
            });

            // Step 4: Confirm the existing reservation (keep the legacy checkpoint ID).
            await step.run("deduct-credits", () => ensureJobCredits(jobId, userId));

            // Step 5: Mark job as completed with result
            await step.run("mark-completed", async () => {
                await completeJob(jobId, {
                    imageUrl: uploadedUrls.originalImageUrl,
                    compressedUrl: uploadedUrls.compressedImageUrl,
                    category: promptResult.category,
                    videoTitle: promptResult.videoTitle,
                });
                await syncProjectJob(jobId);
            });

            return { success: true };
        } catch (error: any) {
            // Mark job as failed with error reason
            await step.run("mark-failed", async () => {
                await failJob(jobId, error);
                await syncProjectJob(jobId);
            });

            console.error("Image generation error in Inngest function:", error);
            throw error;
        }
    }
);
