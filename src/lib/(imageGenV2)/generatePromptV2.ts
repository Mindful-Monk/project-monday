import OpenAI from "openai";

export async function generatePromptV2({ data }: any) {

    // console.log("This is prompt recieved data:------------------------- ", data)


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
    let hasFaceImage;

    if (data.faceImage === null || data.faceImage === undefined || data.faceImage.length < 1) {
        hasFaceImage = false;
    } else {
        hasFaceImage = true;
        // faceInstructions = "You should use the face of the person from the input image. And it should look natural and as a part of the thumbnail. You can change the clothes of the person as if relevent to make the thumbnail feel natural.";
        faceInstructions = "No text should overlap the face.";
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

Important: You are giving this prompt to a machine. Be unambiguous and specific. Your answer should be a single, detailed paragraph (~100 words) describing exactly how the thumbnail should appear visually along with whether it should be highly realistic or animated or something else. No indecisiveness, no alternatives, no vague terms. Image should be ultra-realistic 8k, ultra-detailed, crisp, colorful and vivid. No pixelation, hyperreal clarity.`;

    if (faceInstructions) {
        prompt += ` 6. ${faceInstructions}`;
    }

    if (data.customInstructions) {
        prompt += ` 7. ${data.customInstructions}`;
    }

    // console.log("This is the prompt sending to ai: ", prompt)

    try {

        const openai = new OpenAI();


        // if (hasFaceImage) {

        //     const response = await openai.chat.completions.create({
        //         model: "o4-mini",
        //         messages: [{
        //             role: "user",
        //             content: [
        //                 { type: "text", text: prompt },
        //                 {
        //                     type: "image_url",
        //                     image_url: {
        //                         url: data.faceImage,
        //                         // detail: "high"
        //                     },
        //                 },
        //             ],
        //         }],
        //     });

        //     const reply = response.choices[0].message.content
        //     return reply

        // }

        const response = await openai.responses.create({
            model: "o4-mini",
            input: prompt
        });

        // console.log("Chatgpt: ", response);

        const reply = response.output_text

        return reply


    } catch (error) {
        console.log(error)
        throw error; // Crucial
    }


}

