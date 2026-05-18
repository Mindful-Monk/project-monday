import { inngest } from "../client";
import { generatePromptV2 } from "@/lib/(imageGenV2)/generatePromptV2";
import faceSwap from "@/lib/(imageGen)/faceSwap";
import reframeSeg from "@/lib/reframeSeg";
import uploadImgToS3 from "@/lib/uploadImgToS3";
import User from "@/models/user.model";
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
import { generatePromptV4 } from "@/lib/(imageGenV4)/generatePromptV4";
import sendGptFaceV4 from "@/lib/(imageGenV4)/sendGptFaceV4";
import sendGptV4 from "@/lib/(imageGenV4)/sendGptV4";
import { generatePromptV4Cloude } from "@/lib/(imageGenV4)/generatePromptV4Cloude";

export const generateThumbnail = inngest.createFunction(
    {
        id: "generate-thumbnail",
        name: "Generate Thumbnail",
        retries: 2,
        triggers: [{ event: "thumbnail.generate" }],
    },
    async ({ event, step }) => {
        const { userId, data } = event.data;
        const hasFaceImages = !!(data.data.faceImages && data.data.faceImages.length > 0);
        const modelVersion = data.data.modelVersion
        let cost: number
        if (modelVersion === 'V1') {
            cost = 1;
        } else if (modelVersion === 'V2') {
            cost = hasFaceImages ? 3 : 2;
            if (hasFaceImages && data.data.faceImages.length > 1) {
                throw new Error("V2 model supports maximum 1 face image");
            }
        } else if (modelVersion === 'V2_Fast') {
            cost = hasFaceImages ? 2 : 1;
            if (hasFaceImages && data.data.faceImages.length > 2) {
                throw new Error("V2_Fast model supports maximum 2 face images");
            }
        } else if (modelVersion === 'V3') {
            cost = hasFaceImages ? 4 : 3;
            if (hasFaceImages && data.data.faceImages.length > 7) {
                throw new Error("V3 model supports maximum 7 face images");
            }
        } else if (modelVersion === 'V4') {
            cost = hasFaceImages ? 5 : 4;
            if (hasFaceImages && data.data.faceImages.length > 7) {
                throw new Error("V4 model supports maximum 7 face images");
            }
        } else {
            cost = 2;
        }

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

            // console.log("Prompt generated: ", promptResult.prompt);
            // console.log("Category generated: ", promptResult.category);
            // Step 2: Generate, process, and upload thumbnail
            const uploadedUrls = await step.run("generate-and-upload-thumbnail", async () => {
                // Generate image
                let bufferImg;
                if (hasFaceImages) {
                    // Use the first face image from the array
                    const faceImage = data.data.faceImages[0];
                    // console.log('This is faceImage (first from array)----', faceImage)
                    let res;
                    if (modelVersion === "V2") {
                        // console.log('V2 with face: calling sendSegFaceImgV2...');
                        res = await sendGptFaceV2(data, promptResult.prompt);
                        // console.log('sendSegFaceImgV2 result:', res ? `Buffer size: ${res.length}` : 'undefined');

                        // console.log('Calling faceSwap with faceImage:', faceImage?.substring(0, 50) + '...');
                        bufferImg = await faceSwap({ bufferImage: res, faceImage });
                        // console.log('faceSwap result:', bufferImg ? `Buffer size: ${bufferImg.length}` : 'undefined');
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
                                // console.log("Prompt generated: ", promptResult.prompt);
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
                            // console.error("Reframe failed, using original image:", reframeError);
                            // Use original image if reframe fails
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
                    category: promptResult.category,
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

            console.error("Image generation error in Inngest function:", error);
            throw error;
        }
    }
);
