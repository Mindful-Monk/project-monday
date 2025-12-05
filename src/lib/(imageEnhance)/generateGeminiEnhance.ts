import { GoogleGenAI, Modality } from '@google/genai';

// Initialize Vertex AI
// Fallback to the project ID used in editingImage/route.ts if env var is missing
const project = process.env.GOOGLE_CLOUD_PROJECT_ID || 'gen-lang-client-0944058757';
const location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';

const client = new GoogleGenAI({
    vertexai: true,
    project: project,
    location: location,
});

// Instantiate the model
const model = 'gemini-3-pro-image-preview';

async function generateGeminiEnhance({ data }: any) {

    // console.log("Starting generateGeminiEnhance...");
    const inputImg = data.faceImage;

    // Prompt from generateSeg.ts
    const prompt = "You are an expert in thumbnail designer. Enhance this thumbnail to make it viral and eye-catching using popular styles, colors, and fonts. Follow these rules: 1. Don't add text if none exists in the original. 2. Make everything highly detailed. 3. If people are present, ensure faces and expressions are extremely detailed.";
    // const prompt = "make him smile"

    const contentParts: any[] = [
        {
            text: prompt
        }
    ];

    if (inputImg) {
        // inputImg is expected to be a base64 string (data:image/jpeg;base64,...)
        // We need to strip the header if present.

        let base64Data = inputImg;
        let mimeType = 'image/png'; // Default

        if (inputImg.includes('base64,')) {
            const matches = inputImg.match(/^data:(image\/\w+);base64,(.+)$/);
            if (matches && matches.length === 3) {
                mimeType = matches[1];
                base64Data = matches[2];
            } else {
                // Fallback split if regex fails but comma exists
                base64Data = inputImg.split('base64,')[1];
            }
        }

        // console.log(`Image data prepared. MimeType: ${mimeType}, Base64 length: ${base64Data.length}`);

        contentParts.push({
            inlineData: {
                mimeType: mimeType,
                data: base64Data
            }
        });
    } else {
        console.warn("No input image found in data.faceImage");
    }

    try {
        const groundingTool = {
            googleSearch: {},
        };

        // console.log(`Sending request to Vertex AI. Project: ${project}, Location: ${location}, Model: ${model}`);

        const response = await client.models.generateContent({
            model: model,
            contents: [{ role: 'user', parts: contentParts }],
            config: {
                responseModalities: [Modality.TEXT, Modality.IMAGE],
                tools: [groundingTool],
                imageConfig: {
                    imageSize: "2K",
                },
            }
        });

        // console.log("Vertex AI Response received:", JSON.stringify(response, null, 2));

        if (response && response.candidates && response.candidates.length > 0) {
            const candidate = response.candidates[0];
            if (candidate.content && candidate.content.parts) {
                for (const part of candidate.content.parts) {
                    if (part.inlineData && part.inlineData.data) {
                        console.log("Image generated successfully.");
                        return Buffer.from(part.inlineData.data, 'base64');
                    }
                }
            }
        }

        console.error("No image found in Vertex AI response:", JSON.stringify(response, null, 2));
        throw new Error("No image generated in Vertex AI response");

    } catch (error: any) {
        console.error("Error generating image in generateGeminiEnhance:", error);
        throw error;
    }
}

export default generateGeminiEnhance;
