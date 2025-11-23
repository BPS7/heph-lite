# Heph-Lite: AI Agents for Automated Test Case Creation

A multi-agent system inspired by [NVIDIA's Heph](https://developer.nvidia.com/blog/building-ai-agents-to-automate-software-test-case-creation/) that automates the creation of test specifications and executable tests from requirements and documentation.

## Features

- 🤖 **Multi-Agent Architecture**: Traceability → Spec Generation → Code Generation
- 📚 **RAG-Based Context**: Uses vector search to find relevant documentation
- ⚡ **TypeScript + Playwright**: Generates modern, type-safe tests
- 🎯 **Context-Aware**: Understands APIs, UI components, and business logic from docs

## Quick Start

### Prerequisites
- Node.js 20+
- OpenAI API Key

### Installation

```bash
# Clone or navigate to project
cd heph-lite

# Install dependencies
npm install

# Set your OpenAI API key
# Edit .env and add: OPENAI_API_KEY=sk-...
```

### Run the Agent

```bash
# Generate tests from requirements
npx ts-node src/main.ts

# Run generated tests
npx playwright test
```

## How It Works

### 1. Input: Requirements + Documentation

**data/requirements.json**:
```json
[
  {
    "id": "REQ-001",
    "description": "The system shall allow users to log in..."
  }
]
```

**data/docs/auth_system.md**:
```markdown
# Authentication System
## API
- POST /api/login
- Returns 200 OK with token on success
- Returns 401 Unauthorized on invalid credentials
...
```

### 2. Agent Pipeline

1. **Traceability Agent**: Searches vector store for relevant docs
2. **Spec Agent**: Generates test plan (positive/negative cases)
3. **Code Agent**: Writes executable Playwright tests

### 3. Output: Executable Tests

**tests/REQ-001.spec.ts**:
```typescript
import { test, expect } from '@playwright/test';

test('Successful Login with Valid Credentials', async ({ page }) => {
  await page.goto('https://example.com/login');
  await page.fill('#username', 'validUser');
  await page.fill('#password', 'validPass');
  await page.click('#login-btn');
  // ...
});
```

## Architecture

```
┌─────────────────────┐
│  Requirements.json  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐     ┌──────────────────┐
│ Traceability Agent  │────▶│  Vector Store    │
│  (RAG Retrieval)    │     │ (Documentation)  │
└──────────┬──────────┘     └──────────────────┘
           │
           ▼
┌─────────────────────┐
│   Spec Gen Agent    │
│ (Test Plan + LLM)   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Code Gen Agent    │
│ (Playwright + LLM)  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Generated Tests    │
│   (.spec.ts files)  │
└─────────────────────┘
```-

## Project Structure

```
heph-lite/
├── src/
│   ├── agents/
│   │   ├── traceability.ts    # RAG retrieval
│   │   ├── spec_gen.ts        # Test plan generation
│   │   └── code_gen.ts        # Code generation
│   ├── utils/
│   │   ├── llm.ts             # OpenAI setup
│   │   └── db.ts              # Vector store
│   └── main.ts                # Orchestrator
├── data/
│   ├── docs/                  # Architecture docs (SWAD, ICD)
│   └── requirements.json      # Input requirements
├── tests/                     # Generated tests
├── .env                       # API keys
└── package.json
```

## Configuration

### Environment Variables

Edit `.env` to configure the system:

```bash
# Required: OpenAI API Key
OPENAI_API_KEY=sk-...

# Vector Database Mode: memory | qdrant
VECTOR_DB=memory

# Qdrant Configuration (only used if VECTOR_DB=qdrant)
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION=heph_docs

# Parallel Processing (1-10)
PARALLEL_LIMIT=3
```

### Vector Database Setup

**Memory Mode** (default, good for development):
- No setup needed
- Documents re-ingested on every run
- Limited to available RAM

**Qdrant Mode** (recommended for production):
```bash
# Start Qdrant with Docker
docker-compose up -d

# Verify it's running
curl http://localhost:6333/health

# Update .env
VECTOR_DB=qdrant

# View dashboard at http://localhost:6333/dashboard
```

**Benefits of Qdrant**:
- ✅ Persistent storage (ingest once, use forever)
- ✅ Handles large documentation sets (1000+ files)
- ✅ Better search performance
- ✅ Production-ready

### Parallel Processing

Control how many requirements are processed simultaneously:

```bash
# Conservative (API rate limits)
PARALLEL_LIMIT=1

# Balanced (default)
PARALLEL_LIMIT=3

# Aggressive (fast processing)
PARALLEL_LIMIT=5
```

### Customize LLM Model

Edit `src/utils/llm.ts`:
```typescript
export const getLLM = (modelName: string = "gpt-4o") => {
  // Change to "gpt-4-turbo" or "gpt-3.5-turbo"
  return new ChatOpenAI({ modelName });
};
```

### Add More Documentation

Organize documentation by module for better context:

```
data/docs/
├── auth/
│   ├── login.md
│   └── logout.md
├── payment/
│   └── checkout.md
└── user_profile/
    └── settings.md
```

The system will automatically:
1. Recursively scan all subdirectories
2. Extract module/component metadata from file paths
3. Chunk and embed documents
4. Use metadata for targeted context retrieval

**See [docs/scaling.md](docs/scaling.md) for complete scaling guide.**

## Example Output

Running `npx ts-node src/main.ts` (with parallel processing):

```
=== Heph-Lite: Automated Test Generation ===
Vector DB: memory
Parallel Limit: 3

Initializing vector store in memory mode...
Found: auth_system.md [module: root]
Ingested 1 chunks from 1 documents.

Found 1 requirement(s) to process

Processing Requirement: REQ-001
Tracing requirement: The system shall allow users to log in...
  ✓ Saved spec to tests/REQ-001_spec.md
  ✓ Saved code to tests/REQ-001.spec.ts
  ✓ Completed in 12.34s

=== Summary ===
Total Requirements: 1
✓ Succeeded: 1
✗ Failed: 0
Total Time: 15.67s
Avg Time per Requirement: 15.67s
```

Running `npx playwright test`:

```
Running 2 tests using 1 worker

  ✓  TC001: Successful Login with Valid Credentials
  ✓  TC002: Account Lockout After 3 Failed Login Attempts

  2 passed (2.4s)
```

## Scaling for Production

🚀 **See [docs/scaling.md](docs/scaling.md)** for comprehensive guide covering:
- Vector database options (Memory vs Qdrant)
- Documentation organization strategies
- Parallel processing configuration
- Performance tuning and optimization
- Monitoring and observability

## Extending the System

### Add New Test Frameworks

Modify `src/agents/code_gen.ts` to target different frameworks:
- Python + pytest
- Java + JUnit
- C# + NUnit

### Add Coverage Feedback Loop

1. Run generated tests
2. Collect coverage data
3. Feed back to agents to generate missing tests

### Integrate with Requirement Management

Connect to Jama, JIRA, or Azure DevOps to auto-fetch requirements instead of using JSON.

## Troubleshooting

### Missing dependencies after update
```bash
npm install --legacy-peer-deps
```

### "Cannot find module 'langchain/...''"
```bash
npm install langchain@0.2 --legacy-peer-deps
```

### Qdrant connection errors
```bash
# Check if Qdrant is running
docker ps | grep qdrant

# Start if not running
docker-compose up -d

# Check logs
docker-compose logs qdrant
```

### TypeScript errors with moduleResolution
Update `tsconfig.json`:
```json
{
  "compilerOptions": {
    "moduleResolution": "Node16",
    "module": "Node16"
  }
}
```

### Playwright not installed
```bash
npx playwright install
```

## Credits

Inspired by:
- [NVIDIA Heph Framework](https://developer.nvidia.com/blog/building-ai-agents-to-automate-software-test-case-creation/)
- [LangChain](https://js.langchain.com/)
- [Playwright](https://playwright.dev/)

## License

MIT
