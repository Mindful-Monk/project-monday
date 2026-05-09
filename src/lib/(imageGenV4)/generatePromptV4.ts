import OpenAI from "openai";
import { z } from "zod";
import { zodTextFormat } from "openai/helpers/zod";


export async function generatePromptV4({ data }: any) {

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
        style = "Thumbnail style should be exactly similar to popular thumbnails of youtuber ‘mrbeast’"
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

    let prompt = `You are a professional thumbnail designer. Suggest a highly attractive and eye-catching YouTube thumbnail for the video titled: ‘${data.videoTitle}’. Your response must begin with the phrase: “An image of”.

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
   - YouTuber names or phrases like “big YouTubers”
   - Irrelevant or excessive visual elements
   - Dull, unclear, or hard-to-read text
   - Text ending in both “?!” (e.g., “This happened?!”)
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
`;

    if (faceInstructions) {
        prompt += ` 6. ${faceInstructions}`;
    }

    if (data.customInstructions) {
        prompt += ` 7. ${data.customInstructions}`;
    }

    // console.log("This is the prompt sending to ai: ", prompt)

    try {
        const openai = new OpenAI();


        async function fetchWebContext(openai: OpenAI, videoTitle: string): Promise<string> {
            try {
                const response = await openai.responses.create({
                    model: "gpt-4.1-mini",
                    tools: [{ type: "web_search_preview", search_context_size: "medium" }],
                    input: `Search the web for the topic: "${videoTitle}".

Return ONLY a short plain-text paragraph (no markdown, no links, no URLs, no citations, no bullet points, no formatting) containing:
- Key real-world facts, names, numbers, dates, or outcomes related to this topic right now
- Any trending visual style or color scheme associated with this topic

Keep it under 80 words. Write it as a flat sentence, not a list.`,
                });

                let text = response.output_text?.trim() || "";
                // Strip any remaining markdown links, URLs, bold/italic markers
                text = text
                    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')  // [text](url) → text
                    .replace(/https?:\/\/\S+/g, '')            // bare URLs
                    .replace(/\*\*/g, '')                       // bold
                    .replace(/\*/g, '')                         // italic
                    .replace(/-\s+/g, '')                       // bullet dashes
                    .replace(/\n{2,}/g, ' ')                   // collapse newlines
                    .trim();

                if (text.length > 20) return text;
                return "";
            } catch (err) {
                console.warn("Web search context failed (non-fatal):", err);
                return "";
            }
        }


        const outputFormat = z.object({
            prompt: z.string(),
            category: z.array(z.string()),
        });


        // Fetch real-time web context about the topic
        const webContext = await fetchWebContext(openai, data.videoTitle);
        if (webContext) {
            prompt += `\n\nReal-time context about this topic: ${webContext}`;
        }

        // console.log("Web context fetched: ", webContext ? "yes" : "none");
        // console.log("This is web response: ", webContext);

        if (hasFaceImages) {
            // 1. Initialize content with the text prompt
            const messageContent: Array<{ type: "text", text: string } | { type: "image_url", image_url: { url: string, detail: string } }> = [{
                type: "text" as const,
                text: `${prompt}\n\nPlease respond with a JSON object containing:\n- "prompt": the thumbnail description\n- "category": an array of relevant categories from the list provided`
            }];

            // 2. Loop through images and append them
            if (Array.isArray(data.faceImages)) {
                data.faceImages.forEach((imgUrl: string) => {
                    messageContent.push({
                        type: "image_url" as const,
                        image_url: {
                            url: imgUrl,
                            detail: "high"
                        },
                    });
                });
            }

            // 3. Send the request with the dynamic array
            const response = await openai.chat.completions.create({
                model: "gpt-5.4", // Ensure you have access to this specific model version
                messages: [
                    {
                        role: "system",
                        content: `You are an expert AI image prompt engineer specializing in face-consistent image generation. The user will provide a reference face image and a scene description. Rewrite the prompt as a dense visual scene description with these rules:
- Start with: "The person in the reference image —"
- Then describe the scene, pose, costume, lighting
- Never say "a person" or "a soldier" — always anchor to "the person from the reference image"
- Include: "preserve facial identity, photorealistic face, ultra-detailed facial features"
- Remove all instructional/marketing language. Rewrite the user's prompt as a dense, visual scene description optimized for an AI image model. Remove all instructional language, design rules, and marketing terms. Only describe what the image looks like — subjects, lighting, colors, composition, atmosphere, camera angle, text placement. Be specific and vivid.`
                    },
                    {
                        role: "user",
                        content: messageContent as any
                    }
                ],
                response_format: {
                    type: "json_object"
                }
            });

            // console.log("ChatGPT 5 with image (chat completions): ", response);
            const reply = JSON.parse(response.choices[0].message.content || "{}");

            // Ensure category is included, fallback to empty array if missing
            if (!reply.category || !Array.isArray(reply.category)) {
                reply.category = [];
            }

            return reply;

        } else {
            // Use regular ChatGPT 5 for text-only prompts
            const response = await openai.responses.create({
                model: "gpt-5.4",
                input: [
                    {
                        role: "system",
                        content:
                            "You are an expert image prompt engineer. Rewrite the user's prompt as a dense, visual scene description optimized for an AI image model. Remove all instructional language, design rules, and marketing terms. Only describe what the image looks like — subjects, lighting, colors, composition, atmosphere, camera angle, text placement. Be specific and vivid.",
                    },
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                text: {
                    format: zodTextFormat(outputFormat, "event"),
                },
            });

            // console.log("ChatGPT 5 text-only: ", response);
            const reply = JSON.parse(response.output_text);

            // Ensure category is included, fallback to empty array if missing
            if (!reply.category || !Array.isArray(reply.category)) {
                reply.category = [];
            }

            return reply;
        }

    } catch (error) {
        console.log(error);
        throw error;
    }


}
