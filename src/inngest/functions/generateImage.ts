import { inngest } from "../client";
import { generatePromptV2 } from "@/lib/(imageGenV2)/generatePromptV2";
import faceSwap from "@/lib/(imageGen)/faceSwap";
import reframeSeg from "@/lib/reframeSeg";
import uploadImgToS3 from "@/lib/uploadImgToS3";
import User from "@/models/user.model";
import Job from "@/models/job.model";
import GeneratedImage from "@/models/generatedImage.model";
import mongoose from "mongoose";
import { generatePrompt } from "@/lib/(imageGen)/generatePrompt";
import { generatePromptV2_Fast } from "@/lib/(imageGenV2_Fast)/generatePromptV2_Fast";
import sendSeg from "@/lib/(imageGen)/sendSeg";
import sendSegV2_Fast from "@/lib/(imageGenV2_Fast)/sendSegV2_Fast";
import sendSegFaceImgV2_Fast from "@/lib/(imageGenV2_Fast)/sendSegFaceImgV2_Fast";
import sendGptV2 from "@/lib/(imageGenV2)/sendGptV2";
import sendGptFaceV2 from "@/lib/(imageGenV2)/sendGptFaceV2";
import sendGemini from "@/lib/(imageGenV3)/sendGemini";
import sendGeminiFace from "@/lib/(imageGenV3)/sendGeminiFace";
import { generateOpenRouterImage, generateOpenRouterImageWithFaces } from "@/lib/(imageGenV3)/sendOpenRouter";
import { createPromptForGemini } from "@/lib/(imageGenV3)/createPromptForGemini";
import axios from "axios";
import { generateCategory } from "@/lib/(imageGenV3)/generateCategory";
import { humanizeError } from "@/lib/humanizeError";
import { generatePromptV4 } from "@/lib/(imageGenV4)/generatePromptV4";
import sendGptFaceV4 from "@/lib/(imageGenV4)/sendGptFaceV4";
import sendGptV4 from "@/lib/(imageGenV4)/sendGptV4";
import { generatePromptV4Cloude } from "@/lib/(imageGenV4)/generatePromptV4Cloude";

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
                    await Job.findByIdAndUpdate(jobId, {
                        status: "failed",
                        error: humanizeError(error?.message || "Image generation failed after all retries."),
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
        const hasFaceImages = !!(data.data.faceImages && data.data.faceImages.length > 0);
        const modelVersion = data.data.modelVersion;

        // Validate face image limits per model (cost comes from the API route — single source of truth)
        if (modelVersion === 'V2' && hasFaceImages && data.data.faceImages.length > 1) {
            throw new Error("V2 model supports maximum 1 face image");
        }
        if (modelVersion === 'V2_Fast' && hasFaceImages && data.data.faceImages.length > 2) {
            throw new Error("V2_Fast model supports maximum 2 face images");
        }
        if ((modelVersion === 'V3' || modelVersion === 'V4') && hasFaceImages && data.data.faceImages.length > 7) {
            throw new Error(`${modelVersion} model supports maximum 7 face images`);
        }

        // Mark job as processing
        await step.run("mark-processing", async () => {
            await Job.findByIdAndUpdate(jobId, { status: "processing" });
        });

        try {
            // Step 1: Generate prompt
            const promptResult = await step.run(`generate-prompt-${modelVersion}`, async () => {
                let res;
                if (modelVersion === "V1") {
                    res = await generatePrompt(data);
                } else if (modelVersion === "V2") {
                    res = await generatePromptV2(data);
                } else if (modelVersion === "V2_Fast") {
                    res = await generatePromptV2_Fast(data);
                } else if (modelVersion === "V3") {
                    return {
                        prompt: "",
                        category: await generateCategory(data),
                    }
                } else if (modelVersion === "V4") {
                    res = await generatePromptV4Cloude(data);
                } else {
                    throw new Error(`Invalid model version: ${modelVersion}`);
                }
                return {
                    prompt: res.prompt,
                    category: res.category,
                }
            });

            // Step 2: Generate, process, and upload thumbnail
            const uploadedUrls = await step.run("generate-and-upload-thumbnail", async () => {
                // Generate image
                let bufferImg;
                if (hasFaceImages) {
                    const faceImage = data.data.faceImages[0];
                    let res;
                    if (modelVersion === "V2") {
                        res = await sendGptFaceV2(data, promptResult.prompt);
                        bufferImg = await faceSwap({ bufferImage: res, faceImage });
                    } else if (modelVersion === "V2_Fast") {
                        bufferImg = await sendSegFaceImgV2_Fast(data, promptResult.prompt);
                    } else if (modelVersion === "V3") {
                        try {
                            bufferImg = await sendGeminiFace(data);
                        } catch (error: any) {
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
                    } else if (modelVersion === "V4") {
                        bufferImg = await sendGptFaceV4(data, promptResult.prompt);
                    } else {
                        throw new Error(`Invalid model version: ${modelVersion}`);
                    }
                } else {
                    if (modelVersion === "V1") {
                        bufferImg = await sendSeg(data, promptResult.prompt);
                    } else if (modelVersion === "V2") {
                        bufferImg = await sendGptV2(data, promptResult.prompt);
                    } else if (modelVersion === "V2_Fast") {
                        bufferImg = await sendSegV2_Fast(data, promptResult.prompt);
                    } else if (modelVersion === "V3") {
                        try {
                            bufferImg = await sendGemini(data);
                        } catch (error: any) {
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

                let generatedImg = bufferImg;

                // Reframe if needed (optional - skip if fails)
                if (modelVersion === "V2") {
                    const aspectRatio = data.data.aspectRatio;
                    const quality = "standard";
                    if (aspectRatio === "16:9") {
                        try {
                            generatedImg = await reframeSeg({ bufferImg, aspectRatio, quality });
                        } catch (reframeError) {
                            generatedImg = bufferImg;
                        }
                    }
                }

                // Upload to S3
                return await uploadImgToS3({ generatedImg });
            });

            // Step 3: Save to database
            await step.run("save-to-database", async () => {
                const imageData = data.data;
                const newImageData = {
                    userId: new mongoose.Types.ObjectId(userId),
                    url: uploadedUrls.originalImageUrl,
                    compressedUrl: uploadedUrls.compressedImageUrl || undefined,
                    videoTitle: imageData.videoTitle || undefined,
                    isTextOnThumbnail: imageData.includeText?.toString() || undefined,
                    textOnThumbnail: imageData.textOnThumbnail || undefined,
                    includePerson: imageData.includePerson?.toString() || undefined,
                    style: imageData.style || undefined,
                    aspectRatio: imageData.aspectRatio || undefined,
                    customInstruction: imageData.customInstructions || undefined,
                    modelVersion: imageData.modelVersion || "V2",
                    isPrivate: imageData.isPrivate || false,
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

            // Step 4: Deduct credits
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

            // Step 5: Mark job as completed with result
            await step.run("mark-completed", async () => {
                await Job.findByIdAndUpdate(jobId, {
                    status: "completed",
                    result: {
                        imageUrl: uploadedUrls.originalImageUrl,
                        compressedUrl: uploadedUrls.compressedImageUrl,
                        category: promptResult.category,
                    },
                    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                });
            });

            return { success: true };
        } catch (error: any) {
            // Mark job as failed with error reason
            await step.run("mark-failed", async () => {
                const errorMessage = humanizeError(error?.message || "Image generation failed. Please try again.");
                await Job.findByIdAndUpdate(jobId, {
                    status: "failed",
                    error: errorMessage,
                    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                });
            });

            console.error("Image generation error in Inngest function:", error);
            throw error;
        }
    }
);
