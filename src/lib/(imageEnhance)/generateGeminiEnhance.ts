import { GoogleGenAI, Modality } from '@google/genai';
import axios from 'axios';

// Initialize Vertex AI
const project = process.env.GOOGLE_CLOUD_PROJECT_ID;
const location = process.env.GOOGLE_CLOUD_LOCATION;

const client = new GoogleGenAI({
    vertexai: true,
    project: project,
    location: location,
});

const model = 'gemini-3.1-flash-image-preview';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const ENHANCE_PROMPT = "You are an expert in thumbnail designer. Enhance this thumbnail to make it viral and eye-catching using popular styles, colors, and fonts. Follow these rules: 1. Don't add text if none exists in the original. 2. Make everything highly detailed. 3. If people are present, ensure faces and expressions are extremely detailed.";

async function generateGeminiEnhance({ data }: any) {
    const inputImg = data.faceImage;

    // Parse base64 image data
    let base64Data = inputImg || '';
    let mimeType = 'image/png';

    if (inputImg && inputImg.includes('base64,')) {
        const matches = inputImg.match(/^data:(image\/\w+);base64,(.+)$/);
        if (matches && matches.length === 3) {
            mimeType = matches[1];
            base64Data = matches[2];
        } else {
            base64Data = inputImg.split('base64,')[1];
        }
    }

    // Vertex AI parts
    const vertexParts: any[] = [{ text: ENHANCE_PROMPT }];
    if (inputImg) {
        vertexParts.push({
            inlineData: { mimeType, data: base64Data }
        });
    }

    // OpenRouter parts
    const openRouterParts: any[] = [{ type: "text", text: ENHANCE_PROMPT }];
    if (inputImg) {
        openRouterParts.push({
            type: "image_url",
            image_url: {
                url: inputImg.startsWith('data:') ? inputImg : `data:${mimeType};base64,${base64Data}`
            }
        });
    }

    // Try Vertex AI first (primary)
    try {
        const groundingTool = { googleSearch: {} };

        const response = await client.models.generateContent({
            model: model,
            contents: [{ role: 'user', parts: vertexParts }],
            config: {
                responseModalities: [Modality.TEXT, Modality.IMAGE],
                tools: [groundingTool],
                imageConfig: {
                    imageSize: "1K",
                },
            }
        });

        if (response && response.candidates && response.candidates.length > 0) {
            const candidate = response.candidates[0];
            if (candidate.content && candidate.content.parts) {
                for (const part of candidate.content.parts) {
                    if (part.inlineData && part.inlineData.data) {
                        console.log("Image enhanced successfully via Vertex AI.");
                        return Buffer.from(part.inlineData.data, 'base64');
                    }
                }
            }
        }

        throw new Error("Vertex AI returned no image for enhancement");

    } catch (vertexError: any) {
        console.warn("Vertex AI enhance failed, attempting OpenRouter fallback...", vertexError.message);

        // Fallback to OpenRouter
        if (!OPENROUTER_API_KEY) {
            throw new Error(`Vertex AI failed: ${vertexError.message} || OPENROUTER_API_KEY not set for fallback.`);
        }

        try {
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
                console.log("Image enhanced successfully via OpenRouter fallback.");
                return Buffer.from(imgResponse.data);
            }

            throw new Error(`Vertex AI failed: ${vertexError.message} || OpenRouter fallback returned no image`);

        } catch (openRouterError: any) {
            console.error("OpenRouter enhance fallback also failed:", openRouterError.message);
            throw new Error(`Enhancement failed on both Vertex AI and OpenRouter. Vertex: ${vertexError.message} | OpenRouter: ${openRouterError.message}`);
        }
    }
}

export default generateGeminiEnhance;
