import { getLLM } from "../utils/llm";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";

export const generateTestSpec = async (
    requirement: string,
    context: string
): Promise<string> => {
    console.log("Generating test specification...");

    const llm = getLLM();

    const template = `
You are an expert QA Engineer. Your goal is to create a comprehensive test specification for a given requirement, based on the provided architecture and interface documentation.

REQUIREMENT:
{requirement}

CONTEXT (Architecture & APIs):
{context}

INSTRUCTIONS:
1. Analyze the requirement and the provided context.
2. Identify the key verification steps.
3. Define Positive and Negative test cases.
4. Output the test specification in Markdown format.

FORMAT:
## Test Case ID: [ID]
### Test Case Name: [Name]
**Type**: [Positive/Negative]
**Description**: [Brief description]
**Pre-conditions**: [Setup required]
**Steps**:
1. [Step 1]
2. [Step 2]
...
**Expected Result**: [Outcome]

Generate at least 1 Positive and 1 Negative test case.
`;

    const prompt = await PromptTemplate.fromTemplate(template).format({
        requirement,
        context,
    });

    return await llm.invoke(prompt);
};
