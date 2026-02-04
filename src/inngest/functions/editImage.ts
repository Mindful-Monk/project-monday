import { inngest } from "../client";
import uploadImgToS3 from "@/lib/uploadImgToS3";
import User from "@/models/user.model";
import GeneratedImage from "@/models/generatedImage.model";
import mongoose from "mongoose";
import { GoogleGenAI, Modality } from "@google/genai";
import axios from "axios";

const MAX_IMAGES = 7;
const MAX_SIZE_MB = 10;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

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

                // Prepare image parts for both OpenRouter and Vertex AI
                const openRouterParts: any[] = [{ type: "text", text: prompt }];
                const vertexParts: any[] = [{ text: prompt }];

                // Fetch images from URLs and convert to base64
                for (const imgUrl of imageUrls) {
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

                    const base64Data = buffer.toString('base64');
                    const mimeType = imageResponse.headers.get('content-type') || 'image/png';

                    // OpenRouter format
                    openRouterParts.push({
                        type: "image_url",
                        image_url: {
                            url: `data:${mimeType};base64,${base64Data}`
                        }
                    });

                    // Vertex AI format
                    vertexParts.push({
                        inlineData: { mimeType: mimeType, data: base64Data },
                    });
                }

                let generatedImg: Buffer | null = null;

                // Try OpenRouter first
                try {
                    if (!OPENROUTER_API_KEY) {
                        throw new Error("OPENROUTER_API_KEY not set, skipping to Vertex AI fallback.");
                    }

                    const requestData = {
                        model: "google/gemini-3-pro-image-preview",
                        messages: [
                            {
                                role: "user",
                                content: openRouterParts,
                            },
                        ],
                        modalities: ["image", "text"],
                    };

                    const openRouterResponse = await axios.post(OPENROUTER_URL, requestData, {
                        headers: {
                            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                            "Content-Type": "application/json",
                        },
                    });

                    if (openRouterResponse.data.error) {
                        throw new Error(`OpenRouter API error: ${openRouterResponse.data.error.message || JSON.stringify(openRouterResponse.data.error)}`);
                    }

                    if (!openRouterResponse.data.choices || openRouterResponse.data.choices.length === 0) {
                        throw new Error("No choices returned from OpenRouter API");
                    }

                    const message = openRouterResponse.data.choices[0].message;

                    // Extract image URL from response
                    let imageUrl: string | null = null;
                    if (message.images && message.images.length > 0) {
                        imageUrl = message.images[0]?.image_url?.url || message.images[0]?.url || message.images[0];
                    }
                    if (!imageUrl && message.content && Array.isArray(message.content)) {
                        for (const part of message.content) {
                            if (part.type === 'image_url' && part.image_url?.url) {
                                imageUrl = part.image_url.url;
                                break;
                            } else if (part.type === 'image' && part.url) {
                                imageUrl = part.url;
                                break;
                            }
                        }
                    }

                    if (imageUrl && typeof imageUrl === 'string') {
                        const imgResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
                        generatedImg = Buffer.from(imgResponse.data);
                    } else {
                        throw new Error("No image URL found in OpenRouter response");
                    }

                } catch (openRouterError: any) {
                    console.warn("OpenRouter edit failed, attempting fallback to Vertex AI...", openRouterError.message);

                    // Fallback to Vertex AI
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
                                parts: vertexParts,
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
                        throw new Error(`OpenRouter failed: ${openRouterError.message} || Vertex AI fallback returned no image`);
                    }
                }

                if (!generatedImg) {
                    throw new Error("No image generated from either OpenRouter or Vertex AI");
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
