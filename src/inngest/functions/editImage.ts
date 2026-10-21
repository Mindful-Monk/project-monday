import { inngest } from "../client";
import uploadImgToS3 from "@/lib/uploadImgToS3";
import User from "@/models/user.model";
import Job from "@/models/job.model";
import GeneratedImage from "@/models/generatedImage.model";
import mongoose from "mongoose";
import axios from "axios";
import OpenAI, { toFile } from "openai";
import { humanizeErrorAsync } from "@/lib/humanizeError";

const MAX_IMAGES = 7;
const MAX_SIZE_MB = 10;
const IMAGE_QUALITY = "medium";

// Primary: OpenAI platform
const OPENAI_MODEL = "gpt-image-2.5-sunburst";
const openai = new OpenAI();
// OpenAI Images API takes explicit pixel sizes; unmapped ratios fall back to "auto"
const OPENAI_SIZE_MAP: Record<string, string> = {
    "1:1": "1024x1024",
    "16:9": "1280x720",
    "9:16": "720x1280",
    "3:2": "1536x1024",
    "2:3": "1024x1536",
    "4:3": "1024x768",
    "3:4": "768x1024",
};

// Fallback: OpenRouter
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_IMAGES_URL = "https://openrouter.ai/api/v1/images";
const OPENROUTER_MODEL = "openai/gpt-image-2.5-sunburst";
// Aspect ratios accepted by openai/gpt-image-2.5-sunburst (per /api/v1/images/models)
const OPENROUTER_ASPECT_RATIOS = ["1:1", "3:2", "2:3", "4:3", "3:4", "16:9", "9:16", "21:9", "auto"];

type InputImage = { buffer: Buffer; mimeType: string };

async function editWithOpenAI(prompt: string, images: InputImage[], aspectRatio?: string): Promise<Buffer> {
    const size = (aspectRatio && OPENAI_SIZE_MAP[aspectRatio]) || "auto";

    const result = images.length
        ? await openai.images.edit({
            model: OPENAI_MODEL,
            prompt,
            image: await Promise.all(images.map((img, i) => {
                const ext = img.mimeType.split("/")[1]?.replace("jpeg", "jpg") || "png";
                return toFile(img.buffer, `input-${i + 1}.${ext}`, { type: img.mimeType });
            })) as any,
            size: size as any,
            quality: IMAGE_QUALITY as any,
        })
        : await openai.images.generate({
            model: OPENAI_MODEL,
            prompt,
            size: size as any,
            quality: IMAGE_QUALITY as any,
            n: 1,
        });

    const b64 = result.data?.[0]?.b64_json;
    if (!b64) throw new Error("No image returned from OpenAI");
    return Buffer.from(b64, "base64");
}

async function editWithOpenRouter(prompt: string, images: InputImage[], aspectRatio?: string): Promise<Buffer> {
    if (!OPENROUTER_API_KEY) throw new Error("OPENROUTER_API_KEY not set");

    const inputReferences = images.map((img) => ({
        type: "image_url",
        image_url: { url: `data:${img.mimeType};base64,${img.buffer.toString("base64")}` },
    }));

    const res = await axios.post(OPENROUTER_IMAGES_URL, {
        model: OPENROUTER_MODEL,
        prompt,
        quality: IMAGE_QUALITY,
        aspect_ratio: aspectRatio && OPENROUTER_ASPECT_RATIOS.includes(aspectRatio) ? aspectRatio : "auto",
        n: 1,
        ...(inputReferences.length ? { input_references: inputReferences } : {}),
    }, {
        headers: { "Authorization": `Bearer ${OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
    });

    // console.log("openrouter response:--------- ", res);

    if (res.data.error) throw new Error(`OpenRouter error: ${res.data.error.message || JSON.stringify(res.data.error)}`);

    const b64 = res.data.data?.[0]?.b64_json;
    if (!b64) throw new Error("No image returned from OpenRouter");

    return Buffer.from(b64, 'base64');
}

function describeError(err: any): string {
    const body = err?.response?.data ?? err?.error;
    return body ? (body.error?.message || body.message || JSON.stringify(body)) : (err?.message ?? String(err));
}

async function generateEditedImage(data: any): Promise<Buffer> {
    const prompt = data.textPrompt;
    const imageUrls: string[] = data.images || [];
    const aspectRatio: string | undefined = data.aspectRatio;

    if (imageUrls.length > MAX_IMAGES) {
        throw new Error(`You can only upload up to ${MAX_IMAGES} images.`);
    }

    const images: InputImage[] = [];

    for (const imgUrl of imageUrls) {
        const imageResponse = await fetch(imgUrl);
        if (!imageResponse.ok) throw new Error(`Failed to fetch image from ${imgUrl}`);
        const arrayBuffer = await imageResponse.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const sizeMB = buffer.length / (1024 * 1024);
        if (sizeMB > MAX_SIZE_MB) throw new Error(`Each image must be less than ${MAX_SIZE_MB}MB.`);

        const mimeType = imageResponse.headers.get('content-type') || 'image/png';
        images.push({ buffer, mimeType });
    }

    // Try OpenAI platform first, fall back to OpenRouter
    try {
        return await editWithOpenAI(prompt, images, aspectRatio);
    } catch (oaErr: any) {
        console.warn("OpenAI edit failed, falling back to OpenRouter...", describeError(oaErr));
        try {
            return await editWithOpenRouter(prompt, images, aspectRatio);
        } catch (orErr: any) {
            throw new Error(`OpenAI failed: ${describeError(oaErr)} || OpenRouter failed: ${describeError(orErr)}`);
        }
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
