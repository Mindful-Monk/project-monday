import axios from "axios";
import convertBufferToPublicUrl from "../convertBufferToPublicUrl";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function generatePromptV2_Fast({ data }: any) {

    let includeText
    if (data.includeText == 'auto') {
        includeText = "only include if relevant"
    } else if (data.includeText == 'no') {
        includeText = "please do not include any text on thumbnail and ignore this"
    }

    let includePerson
    if (data.includePerson == 'auto') {
        includePerson = "only include if relevant"
    } else if (data.includePerson == 'no') {
        includePerson = "please do not include any person"
    }

    let style;
    if (data.style == 'auto') {
        style = "eye catching, relevant visuals and elements - zoomed in, focused thumbnail - high contrast, bright colors."
    } else if (data.style == 'textFocused') {
        style = "Dominant text design featuring high-contrast color combinations, oversized font with stroke/shadow effects, and if relevant then put text at the top and behind the person"
    } else if (data.style == 'reactionFace') {
        style = "Close-up facial expressions with amplified emotional intensity, often paired with vibrant blurred backgrounds and supplementary text elements."
    } else if (data.style == 'redArrows') {
        style = "Graphic elements (arrows/circles) in saturated colors strategically guide attention to specific focal points within action-oriented imagery."
    } else if (data.style == 'beforeAfter') {
        style = "Split-frame or side-by-side presentation showcasing contrasting states (quality/time/condition) with clear visual differentiation."
    } else if (data.style == 'neonGlow') {
        style = "Glowing elements, neon color gradients, and artificial light effects applied to technological or futuristic subject matter."
    } else if (data.style == 'darkContrast') {
        style = "High-contrast lighting scenarios with deep shadows and selective illumination, emphasizing mystery or intensity."
    } else if (data.style == 'numberedList') {
        style = "Numerical prominence through dimensional badges or stylized digits, accompanied by clustered thematic icons or symbols."
    } else if (data.style == '3DPop-Out') {
        style = "Three-dimensional rendering techniques creating illusion of physical protrusion, often with material textures (metal/liquid) breaking frame boundaries."
    } else if (data.style == 'minimalistClean') {
        style = "Sparse element placement with deliberate empty areas, monochromatic foundations, and restrained typographic treatment."
    } else if (data.style == 'animatedConcept') {
        style = "Static compositions implying motion through blurred edges, directional streaks, or sequential imagery suggesting animation potential."
    } else if (data.style == 'mrbeast') {
        style = "Thumbnail style should be exactly similar to popular thumbnails of youtuber 'mrbeast'"
    } else {
        throw new Error("Invalid style type");
    }

    let faceInstructions = "";
    let hasFaceImages;

    if (!data.faceImages || !Array.isArray(data.faceImages) || data.faceImages.length < 1) {
        hasFaceImages = false;
    } else {
        hasFaceImages = true;
        faceInstructions = "You should use the face of the person from the input image. The face should look natural and integrated as part of the thumbnail. You may change the person's clothing, pose, or expression to make it relevant to the thumbnail content while maintaining the person's facial features. Ensure the face is clearly visible and well-lit. No text should overlap the face area.";
    }

    let prompt = `You are a professional thumbnail designer. Suggest a highly attractive and eye-catching YouTube thumbnail for the video titled: '${data.videoTitle}'. Your response must begin with the phrase: "An image of".

Follow these steps:
1. Search online for existing popular thumbnails on this topic and take inspiration from their style.
2. Analyze key visual elements (such as colors, composition, text placement, and design hierarchy).
3. Create a thumbnail idea that improves upon the most effective ones while strictly following the rules below.
4. Before responding, reverify and refine your final suggestion.

Rules:
1. Thumbnail must include:
   - Eye-catching, relevant visuals
   - Zoomed-in, focused composition
2. Include person: ${includePerson}
3. Include text: ${includeText}, "${data.textOnThumbnail}"
4. Strictly follow this design style: ${style}
5. Do NOT include:
   - Multiple suggestions
   - YouTuber names or phrases like "big YouTubers"
   - Irrelevant or excessive visual elements
   - Dull, unclear, or hard-to-read text
   - Text ending in both "?!" (e.g., "This happened?!")
   - Long, unrelated text

Important: You are giving this prompt to a machine. Be unambiguous and specific. Your answer should be a single, detailed paragraph (~100 words) describing exactly how the thumbnail should appear visually along with whether it should be highly realistic or animated or something else. No indecisiveness, no alternatives, no vague terms. Image should be ultra-realistic 8k, ultra-detailed, crisp, colorful and vivid. No pixelation, hyperreal clarity.
Also please choose one or many categories from the prompt which suits best the prompt is about. Choose categories from these only- ['gaming',
    'vlogs',
    'comedy',
    'fitness',
    'education',
    'travel',
    'sports',
    'science',
    'tutorials',
    'business',
    'finance',
    'documentary']

Please respond with a JSON object containing:
- "prompt": the thumbnail description
- "category": an array of relevant categories from the list provided
`;

    if (faceInstructions) {
        prompt += ` 6. ${faceInstructions}`;
    }

    if (data.customInstructions) {
        prompt += ` 7. ${data.customInstructions}`;
    }

    try {
        const messageContent: any[] = [];

        // console.log("This is prompt sent ---", prompt)

        // 1. Add text first (Recommended by OpenRouter docs)
        messageContent.push({
            type: "text",
            text: prompt
        });

        // 2. Add multiple images
        // Assuming data.faceImages is an array of strings: string[]
        if (hasFaceImages && Array.isArray(data.faceImages)) {
            data.faceImages.forEach((imageUrl: any) => {
                messageContent.push({
                    type: "image_url",
                    image_url: {
                        url: imageUrl
                    }
                });
            });
        }
        // Fallback if it's just a single string
        else if (hasFaceImages && typeof data.faceImages === 'string') {
            messageContent.push({
                type: "image_url",
                image_url: {
                    url: data.faceImages
                }
            });
        }

        const requestData = {
            model: "anthropic/claude-sonnet-4.5",
            messages: [
                {
                    role: "user",
                    content: messageContent
                }
            ],

            response_format: {
                type: "json_object"
            }
        };

        // console.log("OpenRouter request structure:", JSON.stringify({
        //     ...requestData,
        //     messages: requestData.messages.map((m: any) => ({
        //         role: m.role,
        //         content: m.content.map((c: any) => ({
        //             type: c.type,
        //             ...(c.type === 'image_url' ? { image_url: { url: '[image_url]' } } : { text: c.text.substring(0, 100) + '...' })
        //         }))
        //     }))
        // }, null, 2));

        const response = await axios.post(OPENROUTER_URL, requestData, {
            headers: {
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "Content-Type": "application/json"
            }
        });

        // console.log("OpenRouter response:", response.data);

        // Check for errors in the response
        if (response.data.error) {
            throw new Error(`OpenRouter API error: ${response.data.error.message || JSON.stringify(response.data.error)}`);
        }

        if (!response.data.choices || response.data.choices.length === 0) {
            throw new Error("No choices returned from OpenRouter API");
        }

        // Parse the response from OpenRouter
        let reply;
        try {
            const messageContent = response.data.choices[0].message.content;

            // console.log("Raw message content:", messageContent);

            // The content might be a JSON string or already parsed
            if (typeof messageContent === 'string') {
                // Remove markdown code blocks if present
                let cleanedContent = messageContent
                    .replace(/^```(?:json)?\s*/i, '')
                    .replace(/\s*```\s*$/i, '')
                    .trim();

                reply = JSON.parse(cleanedContent);
            } else {
                reply = messageContent;
            }

            // console.log("Parsed reply:", reply);
        } catch (parseError: any) {
            console.error("Error parsing response:", parseError.message);

            // More robust fallback parsing
            try {
                const messageContent = response.data.choices[0].message.content;

                // Remove markdown code blocks first
                let cleanedContent = messageContent
                    .replace(/^```(?:json)?\s*/i, '')
                    .replace(/\s*```\s*$/i, '')
                    .trim();

                // Try parsing the cleaned content directly
                reply = JSON.parse(cleanedContent);
                // console.log("Successfully parsed from cleaned fallback:", reply);

            } catch (fallbackError: any) {
                console.error("Fallback parsing also failed:", fallbackError.message);
                console.error("Raw response:", JSON.stringify(response.data, null, 2));
                throw new Error("Could not parse JSON from response: " + parseError.message);
            }
        }

        // Ensure category is included, fallback to empty array if missing
        if (!reply.category || !Array.isArray(reply.category)) {
            reply.category = [];
        }

        return reply;

    } catch (error: any) {
        console.error("Error calling OpenRouter API:", error.message);
        if (error.response) {
            console.error("Response status:", error.response.status);
            console.error("Response data:", error.response.data);
        }
        throw error;
    }
}