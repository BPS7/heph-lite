import { getConfig } from "./config";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { Embeddings } from "@langchain/core/embeddings";

// Custom lightweight Gemini Embeddings implementation
class GeminiEmbeddings extends Embeddings {
    private apiKey: string;
    private model: string;

    constructor(config: { apiKey: string; model: string }) {
        super({});
        this.apiKey = config.apiKey;
        this.model = config.model;
    }

    async embedDocuments(documents: string[]): Promise<number[][]> {
        return Promise.all(documents.map(doc => this.embedQuery(doc)));
    }

    async embedQuery(document: string): Promise<number[]> {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:embedContent?key=${this.apiKey}`;

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    model: `models/${this.model}`,
                    content: { parts: [{ text: document }] }
                })
            });

            if (!response.ok) {
                const error = await response.text();
                throw new Error(`Gemini Embedding Error: ${response.status} - ${error}`);
            }

            const data = await response.json();
            return data.embedding.values;
        } catch (error) {
            console.error("Gemini embedding failed:", error);
            // Return zero vector as fallback to prevent crash
            return new Array(768).fill(0);
        }
    }
}

export const getVectorStore = async () => {
    const config = getConfig();
    console.log(`Initializing vector store in ${config.vectorDB.mode} mode...`);

    // Only support memory mode for now (Qdrant packages not available)
    if (config.vectorDB.mode === "qdrant") {
        console.warn("Qdrant mode requested but dependencies not installed. Falling back to memory mode.");
    }

    const embeddings = new GeminiEmbeddings({
        apiKey: config.googleApiKey,
        model: "gemini-embedding-001",
    });

    return new MemoryVectorStore(embeddings);
};
