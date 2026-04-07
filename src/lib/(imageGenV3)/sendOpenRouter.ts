import axios from "axios";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function generateOpenRouterImageWithFaces(prompt: string, faceImages: string[]) {
  try {
    // Build content parts with text prompt and face images
    const contentParts: any[] = [{ type: "text", text: prompt }];

    // Fetch and convert face images to base64
    for (const url of faceImages) {
      try {
        const imageResponse = await fetch(url);
        if (imageResponse.ok) {
          const arrayBuffer = await imageResponse.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          const base64Image = buffer.toString('base64');
          const mimeType = imageResponse.headers.get('content-type') || 'image/jpeg';

          contentParts.push({
            type: "image_url",
            image_url: {
              url: `data:${mimeType};base64,${base64Image}`
            }
          });
        } else {
          console.error(`Failed to fetch face image from ${url}: ${imageResponse.statusText}`);
        }
      } catch (err) {
        console.error(`Error fetching face image from ${url}:`, err);
      }
    }

    const requestData = {
      model: "google/gemini-3.1-flash-image-preview",
      messages: [
        {
          role: "user",
          content: contentParts,
        },
      ],
      modalities: ["image", "text"],
    };

    const response = await axios.post(OPENROUTER_URL, requestData, {
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (response.data.error) {
      throw new Error(`OpenRouter API error: ${response.data.error.message || JSON.stringify(response.data.error)}`);
    }

    if (!response.data.choices || response.data.choices.length === 0) {
      throw new Error("No choices returned from OpenRouter API");
    }

    const message = response.data.choices[0].message;

    // Try to extract images from the response
    if (message.images && message.images.length > 0) {
      const imageUrls = message.images
        .map((image: any) => image?.image_url?.url || image?.url || image)
        .filter((url: string | undefined): url is string => typeof url === 'string' && url.length > 0);

      if (imageUrls.length > 0) {
        return imageUrls;
      }
    }

    // Fallback: check for inline base64 images in content
    if (message.content && Array.isArray(message.content)) {
      const imageUrls: string[] = [];
      for (const part of message.content) {
        if (part.type === 'image_url' && part.image_url?.url) {
          imageUrls.push(part.image_url.url);
        } else if (part.type === 'image' && part.url) {
          imageUrls.push(part.url);
        }
      }
      if (imageUrls.length > 0) {
        return imageUrls;
      }
    }

    console.warn("No images found in OpenRouter response (with faces):", JSON.stringify(response.data, null, 2));
    return [];

  } catch (error: any) {
    console.error("Error generating image with faces via OpenRouter:", error.message);
    if (error.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", error.response.data);
    }
    throw error;
  }
}

export async function generateOpenRouterImage(prompt: string) {
  try {
    const requestData = {
      model: "google/gemini-3.1-flash-image-preview",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      modalities: ["image", "text"],
    };

    const response = await axios.post(OPENROUTER_URL, requestData, {
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    // Check for errors in the response
    if (response.data.error) {
      throw new Error(`OpenRouter API error: ${response.data.error.message || JSON.stringify(response.data.error)}`);
    }

    if (!response.data.choices || response.data.choices.length === 0) {
      throw new Error("No choices returned from OpenRouter API");
    }

    const message = response.data.choices[0].message;

    // Try to extract images from the response
    if (message.images && message.images.length > 0) {
      const imageUrls = message.images
        .map((image: any) => image?.image_url?.url || image?.url || image)
        .filter((url: string | undefined): url is string => typeof url === 'string' && url.length > 0);

      if (imageUrls.length > 0) {
        return imageUrls;
      }
    }

    // Fallback: check for inline base64 images in content
    if (message.content && Array.isArray(message.content)) {
      const imageUrls: string[] = [];
      for (const part of message.content) {
        if (part.type === 'image_url' && part.image_url?.url) {
          imageUrls.push(part.image_url.url);
        } else if (part.type === 'image' && part.url) {
          imageUrls.push(part.url);
        }
      }
      if (imageUrls.length > 0) {
        return imageUrls;
      }
    }

    console.warn("No images found in OpenRouter response:", JSON.stringify(response.data, null, 2));
    return [];

  } catch (error: any) {
    console.error("Error generating image with OpenRouter:", error.message);
    if (error.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", error.response.data);
    }
    throw error;
  }
}