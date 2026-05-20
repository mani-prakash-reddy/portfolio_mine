# RAG Pipelines at Scale: Lessons from 10M Documents

Building a RAG system for a small knowledge base is straightforward. Building one for 10 million documents that still returns answers in under 500ms is a completely different engineering problem.

## The Chunking Problem Nobody Talks About

Every RAG tutorial tells you to chunk your documents at 512 tokens. This is wrong for most real-world corpora. The right chunk size depends on:

- **Query intent distribution**: Are users asking short factual questions or complex analytical ones?
- **Document structure**: Technical docs need different chunking than narrative text
- **Retrieval model**: Different embedding models have different sweet spots

For our corpus, we ended up with a **hierarchical chunking strategy**:

```python
def chunk_document(doc: Document) -> list[Chunk]:
    # Level 1: Semantic sections (2000-4000 tokens)
    sections = split_by_semantic_boundary(doc)
    
    # Level 2: Paragraphs within sections (200-400 tokens)  
    chunks = []
    for section in sections:
        paragraphs = split_by_paragraph(section)
        for para in paragraphs:
            chunks.append(Chunk(
                content=para,
                section_summary=section.summary,
                doc_metadata=doc.metadata
            ))
    return chunks
```

The section summary gets prepended to each paragraph chunk at query time, giving small chunks the context they need.

## Reranking is Not Optional at Scale

At 10M documents, pure vector similarity retrieval has a precision problem. The top-50 results from HNSW are good but not great. A cross-encoder reranker brings precision from ~62% to ~89% in our evals.

The catch: reranking is expensive. The trick is **cascaded retrieval**:

1. Fast ANN retrieval → top 100 candidates (5ms)
2. Lightweight bi-encoder reranker → top 20 (15ms)
3. Heavy cross-encoder reranker → top 5 (80ms)

Total: ~100ms for the retrieval pipeline alone.

## Latency at Scale

> Embedding 10M documents is a one-time cost. Query time latency is what your users actually feel.

Our bottlenecks in order of impact:

- **HNSW index load time** — solved by keeping the index warm in memory and refreshing asynchronously
- **Embedding the query** — solved by batching repeated queries and caching embeddings
- **LLM generation** — solved by streaming responses and showing retrieved context immediately

## What We Got Wrong

We started with a single flat vector index. As the corpus grew, query quality degraded because the index became too dense. The fix was **corpus segmentation** — separate indexes per domain, with a router that decides which index(es) to query. Obvious in hindsight.
