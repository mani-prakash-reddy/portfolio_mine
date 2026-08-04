# Vector Search Internals: HNSW, IVF, and When to Use Each

Every semantic search system is powered by an Approximate Nearest Neighbor (ANN) index. But which one should you use? I benchmarked the main contenders on real production embeddings to find out.

## The Algorithms, Briefly

**HNSW (Hierarchical Navigable Small World)** builds a multi-layer graph where each node connects to its approximate nearest neighbors. Search navigates from the top layer down, pruning the search space at each level.

**IVF-PQ (Inverted File Index with Product Quantization)** clusters vectors into Voronoi cells, compresses vectors using PQ, and at query time only searches the nearest clusters.

**ScaNN (Scalable Nearest Neighbors)** from Google uses anisotropic vector quantization — it quantizes in directions that matter more for the distance function.

## My Benchmark Setup

- **Corpus**: 2.1M document embeddings at 1536 dimensions (OpenAI text-embedding-3-small)
- **Hardware**: Single A100 80GB GPU, 256GB RAM
- **Metric**: Recall@10 at 10ms, 50ms, and 200ms query time budgets

## Results

```
Algorithm   | Recall@10 (10ms) | Recall@10 (50ms) | Build Time | RAM
------------|------------------|------------------|------------|-----
HNSW        | 0.89             | 0.97             | 2.1h       | 18GB
IVF-PQ      | 0.71             | 0.88             | 0.4h       | 4GB
ScaNN       | 0.85             | 0.95             | 1.2h       | 8GB
```

## The Decision Framework

> Don't pick an algorithm — pick the tradeoff that matches your constraints.

**Use HNSW when**:
- You have plenty of RAM
- Query latency is the top priority
- Your corpus is under 50M vectors

**Use IVF-PQ when**:
- RAM is constrained (e.g., you're on a CPU-only machine)
- You can tolerate slightly lower recall
- You need to index billions of vectors

**Use ScaNN when**:
- You're at Google scale (it's built for that)
- You need a good middle ground between HNSW and IVF-PQ

## The Part Benchmarks Don't Show

Index build time matters more than benchmarks suggest. A 2-hour HNSW build means every corpus update has a 2-hour lag. In practice, I run HNSW on the hot corpus (recently indexed documents) and IVF-PQ on the cold corpus (older documents), merging results at query time.

## One More Thing: Dimension Reduction

Before indexing, run your embeddings through PCA to reduce from 1536 to 256 dimensions. You lose less recall than you'd expect (usually 2-4%) and gain a 6x speedup in index build and query time. Do this before you benchmark anything else.
