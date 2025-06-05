import OpenAI from "openai";

export async function generatePrompt({ data }: any) {


    let includeText
    if(data.includeText=='auto'){
        includeText = "only include if relevant"
    }   else if(data.includeText=='no') {
         includeText = "please do not include any text on thumbnail and ignore this"
    }

    let includePerson
    if(data.includePerson=='auto'){
        includePerson = "only include if relevant"
    } else if(data.includePerson=='no') {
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

    const customInstructions = data.customInstructions || "";

    let faceInstructions = "";
    let hasFaceImage

    if (data.faceImage === null || data.faceImage === undefined || data.faceImage.length < 1) {
        hasFaceImage = false;
    } else {
        hasFaceImage = true;
        faceInstructions = "You should describe the face of the person in very detail by taking the attached image as reference. It should match the exact skin color, hairs, hair color, beard (if any), age etc. Though face expression can change as you want to fit for the thumbnail";
    }

    let prompt = `You are an expert of thumbnail designing. Now suggest an attractive, eye-catching YouTube thumbnail for the video title ‘${data.videoTitle}’, your answer should start from ‘An image of’.You should proceed like this: Step 1. Search the topic on the internet to look for the already made popular thumbnails on that topic. Get inspiration from those popular thumbnail styles. Step 2. Now Analyze those thumbnails (example: their color, text style, elements and their positions, etc) Step 3. And try to suggest a thumbnail similar but better to that but keep in mind the rules given to you. Step 4. Now before answering, reverify your answer and improve it. Rules: 1. The thumbnail should have:- eye catching, relevant visuals and elements - zoomed in, focused thumbnail - high contrast, bright colors. 2. Person: ${includePerson}.  3.Text on thumbnail ${includeText}, ${data.textOnThumbnail}.  4. If ‘title’ or ‘text on thumbnail’ is not in english then translate the title into english then proceed and in this case ignore the ‘text on thumbnail’ and do not include any text on thumbnail. 5. Strictly use this style: ${style}
6. Your answer should not include: -Multiple suggestions - name of any youtuber, or something like ‘big youtubers’ - irrelevant information -  too many elements - dull or not clearly visible text - words like youtube or thumbnail - text ending with both ‘?!’ together for example ‘Sample text?!’ - lengthy or irrelevant text on the thumbnail. 7. Keep in mind you are suggesting this to a machine so keep your answer simple and clearly understandable. It should be the exact as the thumbnail will appear. No dillema, no choices, no confusion in the answer you are giving. Your answer should be very detailed (giving every fine detail in a single 100 words paragraph.)`;


// let prompt =  `You are an expert YouTube thumbnail designer.  
// Given:
// - Video title: "${data.videoTitle}”  
// - Include person? {includePerson}  
// - Text on thumbnail: ${includeText}  

// Produce a single, detailed thumbnail description (≈200 words) that begins with “An image of…” by following these steps:

// 1. Research existing popular thumbnails for this topic online; note their most effective design patterns.  
// 2. Analyze key features: color palette, typography, focal elements, and composition.  
// 3. Craft an optimized concept inspired by those patterns, but improved and fully aligned with the rules below.  
// 4. Self-review and refine your description for clarity and precision before submitting.

// Rules:
// - Layout: zoomed-in, high-contrast, bright colors, focused composition.  
// - Visuals: only the specified person and any required elements.  
// - Text: '${data.textOnThumbnail.length > 1 ? `include exactly "${data.textOnThumbnail}"` : "only include if relevant" }' if English; if not English, translate the title into English and omit thumbnail text.  
// - Style: adhere strictly to ${data.style}.
// - Prohibitions: no multiple options, no creator or “YouTube” mentions, no irrelevant or excessive elements, no confusing punctuation (e.g. “?!”), no lengthy or off-topic copy.  
// - Tone: concise, machine-readable, unambiguous—exactly what the final thumbnail should look like.`


    if (faceInstructions) { // Only add if faceInstructions has content
        prompt += ` 7. ${faceInstructions}`;
    }

    if (data.customInstructions) { // Only add if customInstructions has content
        prompt += ` 8. ${customInstructions}`;
    }

    console.log("This is the prompt sending to ai: ", prompt)


   


    try {

        const openai = new OpenAI();


        if (hasFaceImage) {

            const response = await openai.chat.completions.create({
                model: "gpt-4.1",
                messages: [{
                    role: "user",
                    content: [
                        { type: "text", text: prompt },
                        {
                            type: "image_url",
                            image_url: {
                                url: data.faceImage,
                                detail: "high"
                            },
                        },
                    ],
                }],
            });

            const reply = response.choices[0].message.content
            return reply

        }

            const response = await openai.responses.create({
                model: "gpt-4.1",
                input: prompt
            });

            console.log("Chatgpt: ", response);

            const reply = response.output_text

            return reply


    } catch (error) {
        console.log(error)
        throw error; // Crucial
    }


}

