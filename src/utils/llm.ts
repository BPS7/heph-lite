import { getConfig } from "./config";
import { Runnable } from "@langchain/core/runnables";

// Custom lightweight Gemini implementation to bypass npm install issues
class GeminiLLM extends Runnable<string, string> {
    private apiKey: string;
    private model: string;
    public lc_serializable = true;
    public lc_namespace = ["langchain", "llms", "gemini"];

    constructor(config: { apiKey: string; model: string }) {
        super();
        this.apiKey = config.apiKey;
        this.model = config.model;
    }

    async invoke(input: string, options?: any): Promise<string> {
        // Handle both string input and object input (from prompt templates)
        const text = typeof input === 'string' ? input : JSON.stringify(input);

        // Using v1beta endpoint for Gemini 2.0 models
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text }] }]
                })
            });

            if (!response.ok) {
                const error = await response.text();
                throw new Error(`Gemini API Error: ${response.status} - ${error}`);
            }

            const data = await response.json();
            if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
                console.error("Unexpected Gemini response:", JSON.stringify(data, null, 2));
                return "Error: No content generated";
            }
            return data.candidates[0].content.parts[0].text;
        } catch (error) {
            console.error("Gemini generation failed:", error);
            throw error;
        }
    }
}

export const getLLM = () => {
    const config = getConfig();
    return new GeminiLLM({
        apiKey: config.googleApiKey,
        model: "gemini-2.0-flash",
    });
};
