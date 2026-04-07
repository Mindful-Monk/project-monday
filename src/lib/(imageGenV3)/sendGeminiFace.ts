import { GoogleGenAI, Modality, Tool } from '@google/genai';
import { createPromptForGemini } from "./createPromptForGemini";

// Initialize Vertex AI
const project = process.env.GOOGLE_CLOUD_PROJECT_ID;
const location = process.env.GOOGLE_CLOUD_LOCATION;

const client = new GoogleGenAI({
    vertexai: true,
    project: project,
    location: location,
});

// Instantiate the model
const model = 'gemini-3.1-flash-image-preview';

async function sendGeminiFace({ data }: any) {

    // console.log("Starting Gemini Face generation with Vertex AI (@google/genai)...");
    const faceImages = data.faceImages || [];
    // console.log(`Found ${faceImages.length} face images.`);

    const prompt = await createPromptForGemini({ data });
    // console.log("Generated Prompt Length:", prompt.length);

    // Prepare content parts
    // In @google/genai, contents can be a string or an array of parts.
    // Parts can be { text: string } or { inlineData: { mimeType: string, data: string } }
    // or { fileData: { mimeType: string, fileUri: string } }

    const contentParts: any[] = [
        {
            text: prompt
        }
    ];

    if (faceImages && faceImages.length > 0) {
        // Fetch images and convert to base64 inline data
        for (const url of faceImages) {
            try {
                const imageResponse = await fetch(url);
                if (imageResponse.ok) {
                    const arrayBuffer = await imageResponse.arrayBuffer();
                    const buffer = Buffer.from(arrayBuffer);
                    const base64Image = buffer.toString('base64');
                    const mimeType = imageResponse.headers.get('content-type') || 'image/jpeg';

                    contentParts.push({
                        inlineData: {
                            mimeType: mimeType,
                            data: base64Image
                        }
                    });
                } else {
                    console.error(`Failed to fetch face image from ${url}: ${imageResponse.statusText}`);
                }
            } catch (err) {
                console.error(`Error fetching face image from ${url}:`, err);
            }
        }
        // console.log(`Added face images to Gemini payload.`);
    } else {
        console.log("No face images found in data.");
    }

    try {
        // console.log("Sending request to Vertex AI...");

        const groundingTool = {
            googleSearch: {},
        };

        const response = await client.models.generateContent({
            model: model,
            contents: [{ role: 'user', parts: contentParts }],
            config: {
                responseModalities: [Modality.TEXT, Modality.IMAGE],
                tools: [groundingTool],
                imageConfig: {
                    aspectRatio: data.aspectRatio,
                    imageSize: "1K",
                },
            }
        });


        // console.log("Vertex AI Response received.", response);

        if (response && response.candidates && response.candidates.length > 0) {
            const candidate = response.candidates[0];
            if (candidate.content && candidate.content.parts) {
                for (const part of candidate.content.parts) {
                    if (part.inlineData && part.inlineData.data) {
                        // console.log("Image generated successfully (inlineData).");
                        return Buffer.from(part.inlineData.data, 'base64');
                    }
                }
            }
        }

        // console.error("No image found in Vertex AI response:", JSON.stringify(response, null, 2));
        throw new Error("No image generated in Vertex AI response");

    } catch (error: any) {
        console.error("Error generating image in sendGeminiFace:", error.message);
        throw error;
    }
}

export default sendGeminiFace;