import * as fs from "fs";
import * as path from "path";
import { getVectorStore } from "./utils/db";
import { traceRequirement } from "./agents/traceability";
import { generateTestSpec } from "./agents/spec_gen";
import { generateTestCode } from "./agents/code_gen";
import { getConfig } from "./utils/config";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "@langchain/core/documents";

// Optional p-limit import for parallel processing
let pLimit: any = null;
try {
    pLimit = require("p-limit").default || require("p-limit");
} catch (e) {
    console.log("p-limit not available, using sequential processing");
}

interface DocumentMetadata {
    source: string;
    module?: string;
    component?: string;
    type?: "api" | "ui" | "business-logic" | "architecture";
    lastUpdated: string;
}

/**
 * Extract metadata from file path structure
 */
const extractMetadata = (filePath: string, fileName: string): DocumentMetadata => {
    const relativePath = path.relative(path.join(process.cwd(), "data", "docs"), filePath);
    const pathParts = relativePath.split(path.sep);

    let module: string | undefined;
    let component: string | undefined;

    if (pathParts.length > 1) {
        module = pathParts[0];
        if (pathParts.length > 2) {
            component = pathParts[1];
        }
    }

    let type: DocumentMetadata["type"] = "architecture";
    if (fileName.includes("api") || fileName.includes("endpoint")) {
        type = "api";
    } else if (fileName.includes("ui") || fileName.includes("component")) {
        type = "ui";
    } else if (fileName.includes("business") || fileName.includes("logic")) {
        type = "business-logic";
    }

    return {
        source: fileName,
        module,
        component,
        type,
        lastUpdated: new Date().toISOString(),
    };
};

/**
 * Recursively find all markdown and text files
 */
const findDocFiles = (dir: string): string[] => {
    const files: string[] = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            files.push(...findDocFiles(fullPath));
        } else if (entry.isFile() && (entry.name.endsWith(".md") || entry.name.endsWith(".txt"))) {
            files.push(fullPath);
        }
    }

    return files;
};

/**
 * Ingest documentation with metadata
 */
const ingestDocs = async (vectorStore: any) => {
    const DOCS_DIR = path.join(process.cwd(), "data", "docs");
    if (!fs.existsSync(DOCS_DIR)) {
        console.log("Docs dir not found, skipping ingestion.");
        return;
    }

    const filePaths = findDocFiles(DOCS_DIR);
    const docs: Document[] = [];

    for (const filePath of filePaths) {
        const content = fs.readFileSync(filePath, "utf-8");
        const fileName = path.basename(filePath);
        const metadata = extractMetadata(filePath, fileName);

        docs.push(new Document({
            pageContent: content,
            metadata,
        }));

        console.log(`Found: ${fileName} [module: ${metadata.module || "root"}]`);
    }

    if (docs.length > 0) {
        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 200,
        });
        const splitDocs = await splitter.splitDocuments(docs);
        await vectorStore.addDocuments(splitDocs);
        console.log(`Ingested ${splitDocs.length} chunks from ${docs.length} documents.`);
    } else {
        console.log("No documents found to ingest.");
    }
};

/**
 * Process a single requirement
 */
const processRequirement = async (req: any, vectorStore: any) => {
    const startTime = Date.now();
    console.log(`\nProcessing Requirement: ${req.id}`);

    try {
        // 1. Traceability
        const context = await traceRequirement(req.description, vectorStore);

        // 2. Spec Generation
        const spec = await generateTestSpec(req.description, context);
        const specPath = path.join(process.cwd(), "tests", `${req.id}_spec.md`);
        fs.writeFileSync(specPath, spec);
        console.log(`  ✓ Saved spec to ${specPath}`);

        // 3. Code Generation
        const code = await generateTestCode(spec, context);
        const codePath = path.join(process.cwd(), "tests", `${req.id}.spec.ts`);
        fs.writeFileSync(codePath, code);
        console.log(`  ✓ Saved code to ${codePath}`);

        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`  ✓ Completed in ${duration}s`);

        return { success: true, id: req.id, duration: parseFloat(duration) };
    } catch (error) {
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.error(`  ✗ Failed: ${error instanceof Error ? error.message : String(error)}`);

        return { success: false, id: req.id, duration: parseFloat(duration), error };
    }
};

const main = async () => {
    const config = getConfig();
    const startTime = Date.now();

    console.log(`\n=== Heph-Lite: Automated Test Generation ===`);
    console.log(`Vector DB: ${config.vectorDB.mode}`)
    console.log(`Parallel Limit: ${config.parallelLimit}\n`);

    const vectorStore = await getVectorStore();
    await ingestDocs(vectorStore);

    // Load requirements
    const reqPath = path.join(process.cwd(), "data", "requirements.json");
    if (!fs.existsSync(reqPath)) {
        console.error("requirements.json not found!");
        return;
    }

    const requirements = JSON.parse(fs.readFileSync(reqPath, "utf-8"));
    console.log(`\nFound ${requirements.length} requirement(s) to process\n`);

    // Process requirements (parallel if p-limit available, otherwise sequential)
    let results;
    if (pLimit && config.parallelLimit > 1) {
        const limit = pLimit(config.parallelLimit);
        results = await Promise.all(
            requirements.map((req: any) =>
                limit(() => processRequirement(req, vectorStore))
            )
        );
    } else {
        console.log("Using sequential processing");
        results = [];
        for (const req of requirements) {
            results.push(await processRequirement(req, vectorStore));
        }
    }

    // Summary
    const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
    const succeeded = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    console.log(`\n=== Summary ===`);
    console.log(`Total Requirements: ${requirements.length}`);
    console.log(`✓ Succeeded: ${succeeded}`);
    console.log(`✗ Failed: ${failed}`);
    console.log(`Total Time: ${totalTime}s`);
    console.log(`Avg Time per Requirement: ${(parseFloat(totalTime) / requirements.length).toFixed(2)}s`);
};

main().catch(console.error);
