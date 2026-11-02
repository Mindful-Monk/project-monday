import { assertProviderResponseAllowed } from '@/lib/imageProviderErrors';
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
const model = 'gemini-3.1-flash-image';

async function sendGemini({ data }: any) {

  // console.log("Starting Gemini generation with Vertex AI (@google/genai)...");
  // Generate the optimized prompt
  const prompt = await createPromptForGemini({ data });
  // console.log("Generated Prompt Length:", prompt.length);
  // console.log("Prompt Preview:", prompt.substring(0, 100) + "...");

  try {
    // console.log("Sending request to Vertex AI...");

    const groundingTool = {
      googleSearch: {},
    };

    const response = await client.models.generateContent({
      model: model,
      contents: prompt,
      // contents: 'Visualize the current weather forecast for the next 5 days in San Francisco as a clean, modern weather chart. Add a visual on what I should wear each day',
      config: {
        responseModalities: [Modality.TEXT, Modality.IMAGE],
        tools: [groundingTool],
        imageConfig: {
          aspectRatio: data.aspectRatio,
          imageSize: "1K",
        },
      },
    });

    // console.log("Vertex AI Response received.", response);

    assertProviderResponseAllowed(response);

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
    console.error("Error generating image in sendGemini:", error.message);
    throw error;
  }
}

export default sendGemini;