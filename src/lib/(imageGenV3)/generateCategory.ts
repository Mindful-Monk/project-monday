import axios from "axios";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function generateCategory({ data }: any) {

    let prompt = `Choose one or many categories that this video may belong from the title ${data.videoTitle} Choose categories from these only- ['gaming',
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
    Please respond in this format: an array of relevant categories from the list provided`;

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

        console.log("OpenRouter response:", response.data);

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
            reply = response.data.choices[0].message.content;

            console.log("Parsed reply:", reply);
        } catch (parseError: any) {
            console.error("Error parsing response:", parseError.message);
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