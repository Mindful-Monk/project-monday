export async function createPromptForGemini({ data }: any) {

    let includeText
    if (data.includeText == 'auto') {
        includeText = `only include the text ${data.textOnThumbnail || ''} if relevant`
    } else if (data.includeText == 'yes') {
        includeText = `Include the text ${data.textOnThumbnail || ''} in the thumbnail.`
    } else {
        includeText = "please do not include any text on the thumbnail"
    }

    let includePerson
    if (data.includePerson == 'auto') {
        includePerson = "Only include person[s] if relevant in the thumbnail."
    } else if (data.includePerson == 'yes') {
        includePerson = "Include the person or persons in the thumbnail."
    } else {
        includePerson = "Please do not include any person in the thumbnail."
    }

    const aspectRatio = data.aspectRatio

    let platform;
    if (aspectRatio === "16:9") platform = "YouTube (in 16:9 aspect ratio)";
    else if (aspectRatio === "9:16") platform = "Tiktok or instagram reel (in 9:16 aspect ratio)";
    else if (aspectRatio === "1:1") platform = "Instagram post (in 1:1 aspect ratio)";
    else throw new Error("Invalid aspect ratio");

    const styles: Record<string, string> = {
        'auto': "eye catching, relevant visuals and elements - zoomed in, focused thumbnail",
        'textFocused': "Typography-dominant, bold fonts, stroke/shadow effects",
        'reactionFace': "Extreme close-up, intense emotion",
        'redArrows': "Action-oriented, strategic arrows/circles",
        'beforeAfter': "Split-screen comparison, clear contrast, visual differentiation",
        'neonGlow': "Cyberpunk aesthetic, neon gradients, glowing effects, futuristic",
        'darkContrast': "Moody, deep shadows, selective illumination, mystery",
        'numberedList': "Listicle format, dimensional badges, thematic icons",
        '3DPop-Out': "3D illusion, elements breaking frame, material textures",
        'minimalistClean': "Negative space, monochromatic, restrained typography, clean",
        'animatedConcept': "Animated style",
        'mrbeast': "MrBeast thumbnail like style: Hyper-expressive, high saturation, chaotic energy but don't include mr beast face."
    };

    const style = styles[data.style] || styles['auto'];

    let faceInstructions = "";
    if (data.faceImages && Array.isArray(data.faceImages) && data.faceImages.length > 0) {
        faceInstructions = "Use input image[s] provided.";
    }

    let prompt = `You are a professional thumbnail designer. Generate a highly attractive and eye-catching thumbnail for ${platform} for the video titled: "${data.videoTitle}". The thumbnail should be inspired from the popular and viral thumbnails. Pay attention to key visual elements (such as colors, composition, text placement, and design hierarchy). Follow these Rules: Thumbnail must be Eye-catching with relevant visuals and Zoomed-in, focused composition. ${includePerson}. ${includeText}. Strictly follow this design style: ${style}. DO NOT include: Dull, unclear, hard-to-read text or long, unimportant and unrelated text. DO NOT include text ending in both “?!” (e.g., “This happened?!”). Text placement should be correct. Thumbnail should be professional as if created by a highly skilled editor.`


    if (faceInstructions) prompt += `\n ${faceInstructions}`;

    if (data.customInstructions) prompt += `\n ${data.customInstructions}`;

    console.log("This is prompt: ", prompt);

    return prompt;
}