import { getLLM } from "../utils/llm";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";

export const generateTestCode = async (
    testSpec: string,
    context: string
): Promise<string> => {
    console.log("Generating test code...");

    const llm = getLLM();

    const template = `
You are an expert SDET (Software Development Engineer in Test). Your goal is to implement the provided Test Specification using TypeScript and Playwright.

TEST SPECIFICATION:
{testSpec}

CONTEXT (Architecture & APIs):
{context}

INSTRUCTIONS:
1. Write a complete, runnable Playwright test file (.spec.ts).
2. Use standard Playwright patterns (test, expect).
3. Mock external APIs or interactions if the real system is not fully described, but try to be as realistic as possible based on the Context.
4. Include comments explaining the steps.
5. DO NOT use external libraries like 'faker'. Use built-in Math.random() or simple helper functions for random data.
6. Output ONLY the code block (no markdown formatting around it if possible, or I will strip it).

CODE:
`;

    const prompt = await PromptTemplate.fromTemplate(template).format({
        testSpec,
        context,
    });

    const result = await llm.invoke(prompt);

    // Clean up markdown code blocks if present
    return result.replace(/```typescript/g, "").replace(/```/g, "").trim();
};
