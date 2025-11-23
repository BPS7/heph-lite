import { VectorStore } from "@langchain/core/vectorstores";

export interface TraceabilityOptions {
    k?: number;
    moduleFilter?: string;
}

export const traceRequirement = async (
    requirement: string,
    vectorStore: any, // Using any to avoid type mismatch with custom implementation
    options: TraceabilityOptions = {}
): Promise<string> => {
    const { k = 5, moduleFilter } = options;

    console.log(`Tracing requirement: ${requirement.substring(0, 50)}...`);

    // Perform similarity search
    const results = await vectorStore.similaritySearch(requirement, k * 2); // Get more initially for filtering

    // Filter by module if specified
    let filteredResults = results;
    if (moduleFilter) {
        filteredResults = results.filter(
            (doc: any) => doc.metadata.module === moduleFilter
        );

        // If not enough results after filtering, fall back to unfiltered
        if (filteredResults.length < 2) {
            console.log(`Not enough results for module '${moduleFilter}', using all results`);
            filteredResults = results;
        } else {
            console.log(`Filtered to ${filteredResults.length} results for module '${moduleFilter}'`);
        }
    }

    // Take top k after filtering
    const topResults = filteredResults.slice(0, k);

    return topResults.map((doc: any) =>
        `Source: ${doc.metadata.source}${doc.metadata.module ? ` [Module: ${doc.metadata.module}]` : ""}\nContent:\n${doc.pageContent}`
    ).join("\n\n");
};
