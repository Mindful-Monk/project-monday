import axios from "axios";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function generateCategory({ data }: any) {

    let prompt = `Analyze the video title "${data.videoTitle}" and choose one or more relevant categories from the list below.
    
    Allowed Categories:
    ['gaming', 'vlogs', 'comedy', 'fitness', 'education', 'travel', 'sports', 'science', 'tutorials', 'business', 'finance', 'documentary']

    Instructions:
    1. Select the most appropriate categories.
    2. Respond STRICTLY with a valid JSON array of strings.
    3. Do NOT include any markdown formatting (like \`\`\`json), explanations, or extra text.
    4. Example response: ["gaming", "tutorials"]`;

    try {

        const requestData = {
            model: "x-ai/grok-4.1-fast:free",
            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ],
        };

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
        let reply: string[] = [];
        try {
            const content = response.data.choices[0].message.content.trim();
            // console.log("Raw content from LLM:", content);

            // Attempt to parse JSON
            // Handle potential markdown code blocks if the LLM ignores instructions
            const jsonString = content.replace(/^```json\s*/, '').replace(/\s*```$/, '');

            const parsed = JSON.parse(jsonString);

            if (Array.isArray(parsed)) {
                reply = parsed;
            } else if (typeof parsed === 'string') {
                // Fallback if it returns a single string
                reply = [parsed];
            } else {
                // console.warn("Parsed content is not an array:", parsed);
                // Last resort fallback: try to split by comma if it looks like a list
                reply = jsonString.split(',').map((s: string) => s.trim().replace(/['"]/g, ''));
            }

            // console.log("Parsed categories:", reply);
        } catch (parseError: any) {
            console.error("Error parsing response:", parseError.message);
            // Fallback: if JSON parsing fails, try to extract words that match our categories
            const content = response.data.choices[0].message.content;
            const validCategories = ['gaming', 'vlogs', 'comedy', 'fitness', 'education', 'travel', 'sports', 'science', 'tutorials', 'business', 'finance', 'documentary'];
            reply = validCategories.filter(cat => content.toLowerCase().includes(cat));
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