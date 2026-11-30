# Before You Reach for Graph RAG: Hybrid Search, Contextual Retrieval and Reranking

When a RAG system gives bad answers, the instinct is to reach for something new: a graph, an agent, a bigger model. In many systems, the bigger wins are sitting in the retrieval layer you already have. Three changes, **hybrid search, contextual chunks and reranking**, fix the most common failures, cost little, and can be added in a day each.

This post is a practical walkthrough of all three: why each works, what the research and vendor numbers say (and how far to trust them), working code, and how to wire them into one pipeline with a relevance threshold so the system can say "I don't know". It is the hands-on companion to the overview of [RAG architectures](/blogs/rag-architectures-explained).

> [!SUMMARY]
> - Measure retrieval first with a golden set: recall@k, MRR, nDCG.
> - Hybrid search (BM25 + vectors, fused with RRF) fixes exact-term misses.
> - A cross-encoder reranker on the top 50–100 candidates fixes ordering.
> - Contextual chunks fix ambiguity. Test them on your data before paying for them everywhere.
> - A relevance threshold lets the system say "I don't know".

## Step zero: measure retrieval, not just answers

Improving retrieval without measuring it is guesswork. Before changing anything, build a small **golden set**: 50 to 100 real user questions, each labelled with the document or passage that contains the answer. Then compute, at the retrieval stage only:

- **Recall@k**: does the right chunk appear in the top k results?
- **MRR** (mean reciprocal rank): how high does the first right chunk appear?
- **nDCG@k**: a graded version of the same idea when several chunks are partly relevant.

```python
def recall_at_k(retrieved_ids, relevant_ids, k=5):
    return int(any(doc in relevant_ids for doc in retrieved_ids[:k]))

def mrr(retrieved_ids, relevant_ids):
    for rank, doc in enumerate(retrieved_ids, start=1):
        if doc in relevant_ids:
            return 1.0 / rank
    return 0.0

# Average these over your golden set after every change.
```

Everything below should move these numbers. If a change does not, drop it.

## Fix 1: chunking and contextual retrieval

### Chunk by structure, not by character count

Fixed 500-character windows slice through tables, lists, and the sentence that explains the previous one. Cheap improvements:

- **Split on structure:** headings, sections, clauses, or Markdown blocks. Document parsers such as Docling or Unstructured preserve this structure when converting PDFs.
- **Parent-child retrieval:** embed small chunks for precise matching, but return the larger parent section to the model, so the answer comes with its surroundings.
- **Overlap sparingly:** a little overlap rescues boundary cases, but a lot just duplicates results.

### Add context to each chunk

Even a well-cut chunk can be meaningless alone: "The limit is $500 per year" does not say which plan, which product, or which version of the policy. **Contextual retrieval**, published by Anthropic, fixes this by asking an LLM to write a short description of where each chunk sits in its document and prepending it before indexing:

```python
CONTEXT_PROMPT = """<document>
{document}
</document>

Here is a chunk from that document:
<chunk>
{chunk}
</chunk>

Write one or two sentences that situate this chunk within the overall document,
to improve search retrieval. Answer with only the context."""

def contextualize(document: str, chunk: str, llm) -> str:
    context = llm(CONTEXT_PROMPT.format(document=document, chunk=chunk))
    return f"{context}\n\n{chunk}"   # embed and BM25-index THIS text
```

```chart
{
  "title": "Top-20 retrieval failure rate",
  "subtitle": "Anthropic's reported results (lower is better)",
  "max": 6,
  "data": [
    { "label": "Standard embeddings + BM25", "value": 5.7, "display": "5.7%" },
    { "label": "Contextual embeddings + contextual BM25", "value": 2.9, "display": "2.9%" },
    { "label": "Plus reranking", "value": 1.9, "display": "1.9%" }
  ],
  "source": "Anthropic, Contextual Retrieval",
  "sourceUrl": "https://www.anthropic.com/research/contextual-retrieval"
}
```

The context goes into **both** indexes, the embedding and the BM25 index. Anthropic reports that on their test sets the top-20 retrieval failure rate dropped from 5.7% to 2.9% with contextual embeddings plus contextual BM25 (a 49% reduction), and to 1.9% when a reranker was added on top (a 67% reduction).

**How far to trust that.** These are the vendor's own benchmarks, measured at the retrieval stage. Independent results are mixed: one 2026 paper reported only marginal gains from Anthropic-style context in its experiments, while a paper on an assistant for physics-experiment documentation reported substantial improvement on technical documents. The pattern is plausible, since it helps most where chunks are ambiguous without their document, but **run it on your golden set before paying for it across a whole corpus.**

**Cost.** It is a one-time LLM call per chunk at indexing. Because every call includes the same full document, prompt caching (offered by several providers) cuts the bill substantially, and you only repeat the work for chunks that change.

## Fix 2: hybrid search with Reciprocal Rank Fusion

Embeddings capture meaning and blur exact strings. Keyword search (BM25) is the opposite. Run both and fuse the ranked lists.

Many databases do both in one place: OpenSearch, Elasticsearch, Qdrant, and Postgres with pgvector plus full-text search. Merge with **Reciprocal Rank Fusion**, which uses ranks only, so you never have to normalise BM25 scores against cosine similarities:

```python
def reciprocal_rank_fusion(ranked_lists, k=60, top_n=100):
    scores = {}
    for ranking in ranked_lists:
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    fused = sorted(scores, key=scores.get, reverse=True)
    return fused[:top_n]

candidates = reciprocal_rank_fusion([bm25_search(q, 100), vector_search(q, 100)])
```

Try it yourself: reorder the two lists below and move *k* to see how fusion behaves.

```widget rrf-playground
Interactive: reorder a keyword ranking and a vector ranking, change k, and see the fused Reciprocal Rank Fusion order.
```

If your system serves queries with product codes, error strings, legal references or names, hybrid search is often the single largest improvement per hour of work. A useful sanity check: log the queries where BM25 finds the right document and vectors do not (and the reverse). If both directions happen regularly, you need both.

## Fix 3: reranking

A vector index compares precomputed embeddings, so the question and each chunk never interact. A **cross-encoder** reads the question and a candidate together and scores relevance directly. It is much more accurate and much slower, which is why it only runs on the shortlist from fusion.

```python
from sentence_transformers import CrossEncoder

reranker = CrossEncoder("BAAI/bge-reranker-v2-m3", max_length=512)

def rerank(query, chunks, top_n=6):
    pairs = [(query, c.text) for c in chunks]
    scores = reranker.predict(pairs)                    # one score per pair
    ranked = sorted(zip(chunks, scores), key=lambda x: x[1], reverse=True)
    return ranked[:top_n]                               # keep the scores!
```

### Choosing a reranker

- **Open weights:** `bge-reranker-v2-m3` is a common lightweight multilingual baseline, and Qwen3-Reranker is a stronger open option (the 4B variant is Apache 2.0 licensed with long-input support, per one 2026 roundup).
- **Managed APIs:** Cohere Rerank and similar services remove the serving and GPU burden.
- **Late interaction (ColBERT-style):** stores a vector per token and scores with a cheap MaxSim operation, a middle path between bi-encoders and cross-encoders. Libraries like PyLate make it practical to train and serve.

I could not find an independent leaderboard that compares these on identical data. A benchmark on about 145,000 English Amazon reviews saw the best reranker raise Hit@1 from roughly 63% to 83%, and noted the largest model was not the best; a separate RAG paper with a small 93-query test found newer general-purpose rerankers lost to an older MiniLM cross-encoder on its domain. **Rerankers are domain-sensitive. Test two or three candidates on your golden set, and pick on your numbers, not on a public ranking.**

### Using a managed reranker

If you would rather not host a model, Cohere's Rerank API is a drop-in second stage. I used **Cohere Rerank 3.5** in production on the pet-insurance assistant:

```python
import cohere

co = cohere.ClientV2()  # reads CO_API_KEY from the environment

def cohere_rerank(query, chunks, top_n=6):
    response = co.rerank(
        model="rerank-v3.5",
        query=query,
        documents=[c.text for c in chunks],
        top_n=top_n,
    )
    # each result has .index (position in `chunks`) and .relevance_score
    return [(chunks[r.index], r.relevance_score) for r in response.results]
```

One operational lesson here: **relevance scores are not portable between model versions.** Cohere has since retired Rerank 3.5 in favour of its Rerank 4 family, and Pinecone's documentation notes that the newer model returns different relevance scores, so any abstain threshold tuned on the old one needs re-tuning. Treat the threshold as part of the model, and re-run your golden set whenever a provider swaps the model under you.

### Latency budget

A cross-encoder on 50 to 100 chunks adds real latency on a CPU and far less on a GPU. Keep the candidate set to what you need, truncate chunks to what the model can use, and batch the pairs. If latency is tight, try a smaller reranker or reduce candidates from 100 to 30 and measure what you lose.

## Fix 4: a relevance threshold, so the system can say "I don't know"

Rerankers give you something naive RAG never had: a **calibrated-enough score**. Use it. If even the best chunk scores below a threshold, do not generate from irrelevant context. Abstain, ask a clarifying question, or hand off to a human.

```python
ABSTAIN_BELOW = 0.35   # tune on your golden set; scores differ per model

def answer(query):
    candidates = reciprocal_rank_fusion([bm25_search(query, 100), vector_search(query, 100)])
    ranked = rerank(query, load_chunks(candidates), top_n=6)

    if not ranked or ranked[0][1] < ABSTAIN_BELOW:
        return "I couldn't find that in the documents. Let me connect you with a person."

    context = "\n\n".join(f"[{i+1}] {c.text}" for i, (c, _) in enumerate(ranked))
    return llm(PROMPT.format(context=context, question=query))   # cite [1], [2] ...
```

Pick the threshold by plotting score against whether the top chunk was actually relevant on your golden set. Scores are not comparable across models, so re-tune when you swap rerankers. This single guardrail removes a large share of the confident-but-wrong answers that make users distrust an assistant.

## The whole pipeline

1. **Ingest:** parse documents with structure preserved, chunk by section, add context to each chunk.
2. **Index:** write the contextualised text into both a vector index and a BM25 index.
3. **Retrieve:** run both searches (top 100 each) and fuse with RRF.
4. **Rerank:** score the top 50 to 100 with a cross-encoder and keep the best 5 to 8.
5. **Guard:** abstain when the top score is below the threshold.
6. **Generate:** answer from the kept chunks with numbered citations.
7. **Evaluate:** after every change, re-run the golden set and compare recall@k and MRR (retrieval) and faithfulness (generation).

## What I have seen in my own projects

> [!EXPERIENCE]
> On a pet-insurance policy and claims assistant built with LangGraph and ChromaDB, adding **Cohere Rerank 3.5** and guardrails to the pipeline ended with a **30% retrieval accuracy gain** and fewer support escalations. Our testing team generated the golden dataset, and I used an LLM as a judge to score the answers against it.

Policy documents are the textbook case for this stack: dense, full of exclusions, with many near-duplicate passages that differ in one condition, so ranking precision and the willingness to abstain both matter. The write-up is in the [case study](/project/potiki-pet).

The feedback loop after launch mattered as much as the pipeline. After each session we run analytics where an LLM judges which questions were answered well and which left the user unsatisfied, and an agent checks whether the retrieved passages were relevant for the unsatisfying ones. Irrelevant retrieval is logged as a knowledge-base gap rather than a retrieval bug, which tells the content owners what documentation is missing. More on that in [how to evaluate a RAG system](/blogs/rag-evaluation-golden-set-llm-judge).

I have not run a controlled comparison of contextual retrieval on a corpus of my own, so what I say about its gains comes from Anthropic's report and the independent papers, with their caveats.

## When to go beyond this

If, after these four fixes, your failures are mostly **multi-hop questions** or **corpus-wide summaries**, that is the point where graph methods start to pay for themselves. See [LightRAG vs GraphRAG vs HippoRAG](/blogs/lightrag-vs-graphrag-vs-hipporag). If your failures are questions that need several different lookups in sequence, look at agentic routing in the [architecture overview](/blogs/rag-architectures-explained).

## Frequently asked questions

### What is the difference between hybrid search and reranking?

Hybrid search combines keyword and vector retrieval to get a good candidate set. Reranking then re-scores that candidate set with a more accurate model to decide the final order. They solve different problems and work well together.

### Does contextual retrieval replace reranking?

No. Contextual retrieval improves what the first-stage retrievers can find. Reranking improves the order of what they return. Anthropic's own numbers show the two stacking.

### How many chunks should I rerank?

Commonly 50 to 100 candidates down to 5 to 8, but tune it on your golden set against your latency budget.

### Can I do all of this with Postgres?

Largely, yes: pgvector for embeddings, full-text search for BM25-style ranking, RRF in SQL or application code, and a reranker as a separate service.

## Sources and further reading

- [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval) (Anthropic)
- [Reconstructing Context: Evaluating Advanced Chunking Strategies for Retrieval-Augmented Generation](https://arxiv.org/abs/2504.19754)
- [Does Document Structure Help Dense Retrieval? A Placebo-Controlled Ablation](https://arxiv.org/abs/2610.10170)
- [Sentence Transformers: CrossEncoder documentation](https://sbert.net/docs/cross_encoder/usage/usage.html)
- [OpenRAG on GitHub](https://github.com/langflow-ai/openrag) (hybrid search, Docling parsing and reranking in one open-source stack)
