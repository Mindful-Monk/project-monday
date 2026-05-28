import { inngest } from "../client";
import uploadImgToS3 from "@/lib/uploadImgToS3";
import User from "@/models/user.model";
import Job from "@/models/job.model";
import GeneratedImage from "@/models/generatedImage.model";
import mongoose from "mongoose";
import { GoogleGenAI, Modality } from "@google/genai";
import axios from "axios";
import { humanizeErrorAsync } from "@/lib/humanizeError";

const MAX_IMAGES = 7;
const MAX_SIZE_MB = 10;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

async function generateEditedImage(data: any): Promise<Buffer> {
    const prompt = data.textPrompt;
    const imageUrls: string[] = data.images || [];
    const aspectRatio = data.aspectRatio;

    if (imageUrls.length > MAX_IMAGES) {
        throw new Error(`You can only upload up to ${MAX_IMAGES} images.`);
    }

    const openRouterParts: any[] = [{ type: "text", text: prompt }];
    const vertexParts: any[] = [{ text: prompt }];

    for (const imgUrl of imageUrls) {
        const imageResponse = await fetch(imgUrl);
        if (!imageResponse.ok) throw new Error(`Failed to fetch image from ${imgUrl}`);
        const arrayBuffer = await imageResponse.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const sizeMB = buffer.length / (1024 * 1024);
        if (sizeMB > MAX_SIZE_MB) throw new Error(`Each image must be less than ${MAX_SIZE_MB}MB.`);

        const base64Data = buffer.toString('base64');
        const mimeType = imageResponse.headers.get('content-type') || 'image/png';

        openRouterParts.push({ type: "image_url", image_url: { url: `data:${mimeType};base64,${base64Data}` } });
        vertexParts.push({ inlineData: { mimeType, data: base64Data } });
    }

    // Try OpenRouter first
    try {
        if (!OPENROUTER_API_KEY) throw new Error("OPENROUTER_API_KEY not set");

        const res = await axios.post(OPENROUTER_URL, {
            model: "google/gemini-3.1-flash-image-preview",
            messages: [{ role: "user", content: openRouterParts }],
            modalities: ["image", "text"],
        }, {
            headers: { "Authorization": `Bearer ${OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
        });

        // console.log("openrouter response:--------- ", res);

        if (res.data.error) throw new Error(`OpenRouter error: ${res.data.error.message || JSON.stringify(res.data.error)}`);
        if (!res.data.choices?.length) throw new Error("No choices from OpenRouter");

        const message = res.data.choices[0].message;
        // console.log("openrouter choices[0].message:--------- ", JSON.stringify(message, null, 2));
        let imageUrl: string | null = null;
        let imageBase64: string | null = null;
        let imageMime = 'image/png';

        // Check message.images shorthand (some providers)
        if (message.images?.length) imageUrl = message.images[0]?.image_url?.url || message.images[0]?.url || message.images[0];

        // Check content array for image_url or inline base64 (Gemini via OpenRouter returns inline_data)
        if (!imageUrl && Array.isArray(message.content)) {
            for (const part of message.content) {
                if (part.type === 'image_url' && part.image_url?.url) {
                    const url: string = part.image_url.url;
                    if (url.startsWith('data:')) {
                        // data URI — extract base64
                        const [header, b64] = url.split(',');
                        imageBase64 = b64;
                        imageMime = header.replace('data:', '').replace(';base64', '');
                    } else {
                        imageUrl = url;
                    }
                    break;
                }
                if (part.type === 'image' && part.url) { imageUrl = part.url; break; }
                // Gemini native inline_data format
                if (part.type === 'image' && part.image_url?.url) { imageUrl = part.image_url.url; break; }
                if ((part.inlineData || part.inline_data)?.data) {
                    const d = part.inlineData || part.inline_data;
                    imageBase64 = d.data;
                    imageMime = d.mimeType || d.mime_type || 'image/png';
                    break;
                }
            }
        }

        if (imageBase64) return Buffer.from(imageBase64, 'base64');
        if (!imageUrl) throw new Error("No image URL in OpenRouter response");

        const imgRes = await axios.get(imageUrl, { responseType: 'arraybuffer' });
        return Buffer.from(imgRes.data);
    } catch (orErr: any) {
        // console.warn("OpenRouter edit failed, falling back to Vertex AI...", orErr.message);

        const client = new GoogleGenAI({ vertexai: true, project: process.env.GOOGLE_CLOUD_PROJECT_ID, location: process.env.GOOGLE_CLOUD_LOCATION });
        const response = await client.models.generateContent({
            model: "gemini-3.1-flash-image-preview",
            contents: [{ role: "user", parts: vertexParts }],
            config: { responseModalities: [Modality.TEXT, Modality.IMAGE], tools: [{ googleSearch: {} }], imageConfig: { aspectRatio, imageSize: "1K" } },
        });

        // console.log("vertex response:--------- ", response);

        if (response?.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData?.data) return Buffer.from(part.inlineData.data, 'base64');
            }
        }
        throw new Error(`OpenRouter failed: ${orErr.message} || Vertex AI returned no image`);
    }
}

export const editImage = inngest.createFunction(
    {
        id: "edit-image",
        name: "Edit Image",
        retries: 0,
        triggers: [{ event: "image.edit" }],
        onFailure: async ({ error, event }) => {
            try {
                const jobId = (event.data as any).event?.data?.jobId;
                if (jobId) {
                    await Job.findByIdAndUpdate(jobId, {
                        status: "failed",
                        error: await humanizeErrorAsync(error?.message || "Image editing failed after all retries."),
                        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                    });
                }
            } catch (e) { console.error("CRITICAL: onFailure handler failed:", e); }
        },
    },
    async ({ event, step }) => {
        const { userId, jobId, data, cost } = event.data;

        await step.run("mark-processing", async () => {
            await Job.findByIdAndUpdate(jobId, { status: "processing" });
        });

        try {
            const uploadedUrls = await step.run("edit-and-upload", async () => {
                const generatedImg = await generateEditedImage(data);
                return await uploadImgToS3({ generatedImg });
            });

            await step.run("save-to-database", async () => {
                const user = await User.findById(userId);
                const isSubscribed = user && user.subscriptionPlan && user.subscriptionPlan !== 'Free';
                await new GeneratedImage({
                    userId: new mongoose.Types.ObjectId(userId),
                    url: uploadedUrls.originalImageUrl,
                    compressedUrl: uploadedUrls.compressedImageUrl || undefined,
                    modelVersion: "V3",
                    isPrivate: isSubscribed ? true : false,
                    showInExplore: false,
                }).save();
            });

            await step.run("deduct-credits", async () => {
                const user = await User.findById(userId);
                if (!user) throw new Error("User not found during credit deduction");
                let subCredits = user.subscriptionCredits || 0;
                let credits = user.credits || 0;
                let remaining = cost;
                if (subCredits >= remaining) { subCredits -= remaining; remaining = 0; }
                else { remaining -= subCredits; subCredits = 0; credits -= remaining; }
                await User.findByIdAndUpdate(userId, { subscriptionCredits: subCredits, credits });
            });

            await step.run("mark-completed", async () => {
                await Job.findByIdAndUpdate(jobId, {
                    status: "completed",
                    result: { imageUrl: uploadedUrls.originalImageUrl, compressedUrl: uploadedUrls.compressedImageUrl },
                    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                });
            });

            return { success: true };
        } catch (error: any) {
            await step.run("mark-failed", async () => {
                await Job.findByIdAndUpdate(jobId, {
                    status: "failed",
                    error: await humanizeErrorAsync(error?.message || "Image editing failed."),
                    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                });
            });
            console.error("Image editing error in Inngest function:", error);
            throw error;
        }
    }
);
