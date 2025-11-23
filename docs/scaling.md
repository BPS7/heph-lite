# Scaling Heph-Lite for Large Applications

This guide covers how to scale your test automation system for production use with hundreds or thousands of requirements and extensive documentation.

## Table of Contents

- [Vector Database Options](#vector-database-options)
- [Organizing Documentation](#organizing-documentation)
- [Parallel Processing Configuration](#parallel-processing-configuration)
- [Performance Tuning](#performance-tuning)
- [Monitoring and Observability](#monitoring-and-observability)

## Vector Database Options

### Memory Mode (Development)

Best for:
- Development and testing
- Small documentation sets (< 50 files)
- Quick iterations

**Configuration**:
```bash
VECTOR_DB=memory
```

**Pros**:
- No external dependencies
- Fast setup
- No persistence needed

**Cons**:
- Re-ingests documents on every run
- Limited to available RAM
- Not suitable for production

### Qdrant Mode (Production)

Best for:
- Production deployments
- Large documentation sets (100+ files)
- Multiple requirement processing sessions
- Long-term use

**Configuration**:
```bash
VECTOR_DB=qdrant
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION=heph_docs
```

**Setup with Docker**:
```bash
# Start Qdrant
docker-compose up -d

# Verify it's running 
curl http://localhost:6333/health

# View dashboard
# Open http://localhost:6333/dashboard in your browser
```

**Pros**:
- Persistent storage (documents ingested once)
- Handles millions of vectors
- Horizontally scalable
- Built-in filtering and search features

**Cons**:
- Requires Docker or separate deployment
- More complex setup

## Organizing Documentation

### Directory Structure

Organize your documentation by module and component for better context filtering:

```
data/docs/
├── auth/
│   ├── login.md          # module: auth, component: login
│   ├── logout.md         # module: auth, component: logout
│   └── password_reset.md # module: auth, component: password_reset
├── payment/
│   ├── checkout.md       # module: payment, component: checkout
│   └── refunds.md        # module: payment, component: refunds
└── user_profile/
    ├── settings.md       # module: user_profile, component: settings
    └── preferences.md    # module: user_profile, component: preferences
```

### Metadata Extraction

The system automatically extracts metadata from your file structure:

- **Module**: First directory level (`auth`, `payment`, `user_profile`)
- **Component**: Second directory level or filename
- **Type**: Inferred from filename keywords:
  - `api`, `endpoint` → `type: "api"`
  - `ui`, `component` → `type: "ui"`
  - `business`, `logic` → `type: "business-logic"`
  - Default → `type: "architecture"`

### Module Filtering

Use module filtering in the traceability agent:

```typescript
// In your custom processing logic
const context = await traceRequirement(
    req.description, 
    vectorStore,
    { moduleFilter: "auth" }  // Only retrieve auth-related docs
);
```

## Parallel Processing Configuration

### Basic Configuration

Control how many requirements are processed simultaneously:

```bash
# Conservative (low API rate limits or memory)
PARALLEL_LIMIT=1

# Balanced (default, good for most use cases)
PARALLEL_LIMIT=3

# Aggressive (high API rate limits, powerful machine)
PARALLEL_LIMIT=5
```

### Determining Optimal Parallel Limit

Consider these factors:

1. **OpenAI API Rate Limits**:
   - Free tier: 3 requests/minute → `PARALLEL_LIMIT=1`
   - Tier 1: 60 requests/minute → `PARALLEL_LIMIT=3`
   - Tier 2+: Higher limits → `PARALLEL_LIMIT=5+`

2. **System Resources**:
   - Limited RAM (< 8GB): `PARALLEL_LIMIT=2`
   - Standard (8-16GB): `PARALLEL_LIMIT=3`
   - High-end (32GB+): `PARALLEL_LIMIT=5+`

3. **Requirement Complexity**:
   - Complex requirements (long context): Lower limit
   - Simple requirements: Higher limit

### Performance Comparison

Example with 10 requirements:

| Mode | Time | Speedup |
|------|------|---------|
| Sequential (PARALLEL_LIMIT=1) | 300s | 1x |
| Parallel (PARALLEL_LIMIT=3) | 120s | 2.5x |
| Parallel (PARALLEL_LIMIT=5) | 80s | 3.75x |

## Performance Tuning

### 1. Chunk Size Optimization

Adjust chunk size based on your documentation:

```typescript
// In main.ts
const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,    // Default
    chunkOverlap: 200,  // Default
});
```

**Guidelines**:
- **API docs** (structured): `chunkSize: 800`, less overlap
- **Prose docs** (narrative): `chunkSize: 1200`, more overlap
- **Mixed**: Keep defaults

### 2. Retrieval Count (k)

Balance between context quality and token usage:

```typescript
// In traceability.ts - default is k=5
const context = await traceRequirement(
    req.description, 
    vectorStore,
    { k: 3 }  // Fewer chunks = faster, less context
);
```

**Recommendations**:
- **Simple requirements**: `k: 3`
- **Complex requirements**: `k: 7`
- **Default**: `k: 5`

### 3. Model Selection

Choose the right model for each agent:

```typescript
// In utils/llm.ts
export const getLLM = (modelName: string = "gpt-4o") => {
    return new ChatOpenAI({ modelName });
};
```

**Cost/Performance Tradeoffs**:
- **gpt-4o**: Best quality, higher cost
- **gpt-4o-mini**: Good quality, lower cost (recommended)
- **gpt-3.5-turbo**: Fastest, cheapest, lower quality

Consider using different models for different agents:
- Traceability: Not applicable (uses embeddings only)
- Spec Gen: `gpt-4o` (needs reasoning)
- Code Gen: `gpt-4o` (needs precision)

### 4. Caching Strategy

For production, implement caching to avoid regenerating identical tests:

```typescript
// Pseudocode - not implemented
const cacheKey = hash(requirement.description + context);
if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
}
```

## Monitoring and Observability

### Key Metrics to Track

1. **Generation Time**:
   - Per requirement average
   - Total batch time
   - Identify slow requirements

2. **Success Rate**:
   - Requirements processed successfully
   - Failures and their reasons

3. **Token Usage**:
   - Track OpenAI API usage
   - Monitor costs
   - Set budget alerts

4. **Context Quality**:
   - Relevance of retrieved documents
   - Coverage of requirement topics

### Logging Best Practices

The system already includes basic logging. Enhance it:

```typescript
// Add structured logging
console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    requirement_id: req.id,
    phase: "traceability",
    duration_ms: elapsed,
    chunks_retrieved: results.length,
}));
```

### Qdrant Dashboard

Monitor your vector database:
1. Open `http://localhost:6333/dashboard`
2. View collection statistics
3. Check document count
4. Inspect sample vectors

## Troubleshooting

### Issue: Out of Memory

**Solution**: Reduce `PARALLEL_LIMIT` or process in batches

```bash
PARALLEL_LIMIT=1
```

### Issue: OpenAI Rate Limit Errors

**Solution**: Lower parallel limit and add retry logic

```bash
PARALLEL_LIMIT=1
```

### Issue: Slow Processing

**Solutions**:
1. Use Qdrant instead of memory (avoid re-ingestion)
2. Increase `PARALLEL_LIMIT` if you have resources
3. Reduce `k` in traceability to fetch fewer chunks
4. Switch to `gpt-4o-mini` for faster responses

### Issue: Poor Test Quality

**Solutions**:
1. Increase `k` in traceability for more context
2. Improve documentation organization
3. Use module filtering to focus context
4. Switch to `gpt-4o` from `gpt-3.5-turbo`

## Next Steps

1. **Set up monitoring**: Add structured logging and metrics collection
2. **Implement caching**: Cache generated specs/code by content hash
3. **Add feedback loop**: Collect test execution results to improve generation
4. **Scale horizontally**: Run multiple workers in different processes
5. **Integrate with CI/CD**: Auto-generate tests on requirement changes
