import * as dotenv from "dotenv";

dotenv.config();

export type VectorDBMode = "memory" | "qdrant";

export interface HephConfig {
    googleApiKey: string;
    vectorDB: {
        mode: VectorDBMode;
        qdrantUrl: string;
        qdrantCollection: string;
    };
    parallelLimit: number;
}

const getEnvVar = (key: string, defaultValue?: string): string => {
    const value = process.env[key];
    if (!value && !defaultValue) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value || defaultValue!;
};

const getEnvVarAsInt = (key: string, defaultValue: number): number => {
    const value = process.env[key];
    if (!value) return defaultValue;
    const parsed = parseInt(value, 10);
    if (isNaN(parsed)) {
        throw new Error(`Environment variable ${key} must be a number`);
    }
    return parsed;
};

export const getConfig = (): HephConfig => {
    const vectorDBMode = getEnvVar("VECTOR_DB", "memory") as VectorDBMode;

    if (!["memory", "qdrant"].includes(vectorDBMode)) {
        throw new Error(`Invalid VECTOR_DB mode: ${vectorDBMode}. Must be 'memory' or 'qdrant'`);
    }

    return {
        googleApiKey: getEnvVar("GOOGLE_API_KEY"),
        vectorDB: {
            mode: vectorDBMode,
            qdrantUrl: getEnvVar("QDRANT_URL", "http://localhost:6333"),
            qdrantCollection: getEnvVar("QDRANT_COLLECTION", "heph_docs"),
        },
        parallelLimit: getEnvVarAsInt("PARALLEL_LIMIT", 3),
    };
};
