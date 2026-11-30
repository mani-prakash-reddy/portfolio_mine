# RAG Architectures in 2026: Hybrid, Reranked, Graph and Agentic RAG, and When to Use Each

"RAG" now covers everything from a 20-line script that embeds some PDFs to multi-agent systems that plan their own retrieval. The word hasn't changed, but the engineering behind it has. If you are choosing an architecture today, the useful question is not "which RAG is best" but **"which failure am I trying to fix, and what is the cheapest change that fixes it?"**

This guide walks through the main RAG architectures in the order I would adopt them, what each one buys you, what it costs, and where the open-source options (LightRAG, HippoRAG, Microsoft GraphRAG, OpenRAG) fit. It is based on the original papers, official documentation and public benchmarks, plus the RAG systems I have built for production use. Where a claim comes from a vendor or a single benchmark, I say so.

> [!SUMMARY]
> - Fix the failure you actually have: hybrid search for exact terms, a reranker for ordering, context for ambiguous chunks, a threshold for confident-but-wrong answers.
> - Graph RAG (LightRAG, GraphRAG, HippoRAG) helps with multi-hop and corpus-wide questions, but costs noticeably more compute than a good retrieve-and-rerank pipeline.
> - Route between a fast path and an agentic path instead of making everything an agent.
> - Build a golden set first. Without measurement every change is a guess.

## Is RAG still worth it with million-token context windows?

Yes, but the reasons have shifted. Long context makes small corpora easy: if all your knowledge fits comfortably in a prompt (some guides use roughly 200,000 tokens as a rule of thumb, which is a heuristic and not a law), prompt caching can be simpler than a retrieval stack.

Retrieval still wins whenever you have one of these:

- **A corpus bigger than any context window**, or one that changes daily.
- **Cost and latency constraints.** Sending the whole corpus on every question is slow and expensive, even when it fits.
- **Access control.** You can filter retrieval by user permissions; you cannot un-show a document you already put in the prompt.
- **Citations and auditability.** Retrieval gives you a concrete list of passages the answer was built from.
- **Models you host yourself**, which usually have far shorter effective context than frontier APIs.

So the question is not RAG versus long context. It is how much retrieval machinery you need.

## The architectures at a glance

| Architecture | What it adds | Extra cost | Reach for it when |
| --- | --- | --- | --- |
| Naive RAG | Chunk, embed, top-k, generate | Lowest | Prototypes, small clean corpora |
| Hybrid retrieval | Keyword (BM25) plus vector search, fused | Small | Names, codes, acronyms and exact terms matter |
| Reranked RAG | A cross-encoder re-scores the candidates | Moderate (latency) | Answers exist in the top 50 but not the top 5 |
| Contextual retrieval | Each chunk is stored with a short "where am I" blurb | One-time LLM pass at indexing | Chunks lose meaning out of context |
| Graph RAG | An entity-relationship graph built from the corpus | High indexing cost (varies a lot by method) | Multi-hop questions and corpus-wide summaries |
| Agentic RAG | An LLM plans, retrieves, checks and retries | Highest latency and token cost | Complex questions that need several lookups |

The rows are roughly ordered by cost, and that is also the order I would try them in.

## 1. Naive RAG, and why it plateaus

The baseline pipeline: split documents into chunks, embed each chunk, store the vectors, embed the question, take the top-k nearest chunks, and put them in the prompt.

It works surprisingly well on small, clean corpora, which is exactly why it plateaus unnoticed. The failure modes show up once real users arrive:

- **Vocabulary mismatch in the other direction.** Embeddings are good at meaning and weak at exact tokens: product codes, error messages, policy numbers, names.
- **The right chunk is retrieved, but ranked 14th.** Top-k vector similarity is a coarse filter, not a judge of relevance.
- **Chunks without context.** A chunk saying "the limit is $500" does not say which plan, product or year it belongs to.
- **Multi-hop questions.** "Which suppliers affected by the port strike also supply our largest customer?" needs facts from several documents that no single chunk contains.
- **Confident answers from irrelevant context.** With no relevance threshold, the model answers from whatever came back.

Every architecture below exists to fix one of these.

## 2. Hybrid retrieval: BM25 plus vectors

Run a keyword search (BM25) and a vector search in parallel, then merge the two ranked lists. BM25 catches exact terms; vectors catch paraphrases. Most production search stacks, including OpenSearch, Elasticsearch, Postgres with pgvector plus full-text search, and Qdrant, support both.

The standard way to merge is **Reciprocal Rank Fusion (RRF)**, which only needs ranks, not comparable scores:

```python
def rrf(result_lists, k=60):
    """result_lists: list of ranked lists of doc ids (best first)."""
    scores = {}
    for results in result_lists:
        for rank, doc_id in enumerate(results, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

merged = rrf([bm25_ids, vector_ids])
```

The constant `k=60` comes from the original RRF paper and is a sensible default. Hybrid search is the cheapest meaningful upgrade over naive RAG, and I would do it before touching anything else.

## 3. Reranking: the highest-leverage second stage

A vector index compares a question embedding against precomputed chunk embeddings, so the question and the chunk never "see" each other. A **cross-encoder reranker** reads the question and one candidate chunk together and outputs a relevance score. It is far more accurate and far slower, so you only run it on a shortlist.

The standard shape is two-stage:

1. Retrieve a wide candidate set (for example the top 50 to 100 after hybrid fusion).
2. Rerank and keep the top 5 to 8 for the prompt.

Options as of late 2026:

- **Open weights:** Qwen3-Reranker (the 4B model is Apache 2.0 licensed, multilingual, and supports long inputs, according to one 2026 roundup) and `bge-reranker-v2-m3` as a lightweight multilingual baseline.
- **Managed APIs:** Cohere Rerank and similar services, which remove the serving burden.
- **Late interaction (ColBERT-style):** stores per-token vectors and scores with a cheap "MaxSim" operation. It sits between bi-encoders and cross-encoders in cost and quality, and libraries such as PyLate make training and serving practical.

I looked for an independent leaderboard comparing these on identical data and did not find one. The evidence that exists is mixed: one benchmark on roughly 145,000 English Amazon reviews saw the best reranker lift Hit@1 from about 63% to 83%, while a separate RAG paper with a small 93-query test found that newer general-purpose rerankers underperformed an older MiniLM cross-encoder on its domain. **The takeaway is not a model name. It is that rerankers are domain-sensitive, so test two or three on your own questions.** I go through the full pipeline, with code, in the companion post on [hybrid search, contextual retrieval and reranking](/blogs/contextual-retrieval-hybrid-search-reranking).

## 4. Contextual retrieval and better chunking

Chunking decides what your retriever can possibly find. Fixed-size splitting cuts through tables, lists and arguments. Structure-aware splitting (by heading, section or clause) and parent-child retrieval (match on a small chunk, return the larger section around it) are cheap improvements.

**Contextual retrieval**, published by Anthropic, goes further: before indexing, an LLM writes a one-to-two sentence summary of where each chunk sits in its document ("This chunk is from the 2025 pet-insurance policy, section on waiting periods...") and that text is prepended to the chunk before embedding and BM25 indexing. Anthropic reports that on its test sets the top-20 retrieval failure rate fell from 5.7% to 2.9% with contextual embeddings plus contextual BM25, and to 1.9% when a reranker was added: reductions of 49% and 67%.

```chart
{
  "title": "Top-20 retrieval failure rate",
  "subtitle": "Anthropic's contextual retrieval experiments (lower is better)",
  "max": 6,
  "data": [
    { "label": "Standard embeddings + BM25", "value": 5.7, "display": "5.7%" },
    { "label": "+ contextual embeddings and contextual BM25", "value": 2.9, "display": "2.9%" },
    { "label": "+ reranking on top", "value": 1.9, "display": "1.9%" }
  ],
  "source": "Anthropic, Contextual Retrieval",
  "sourceUrl": "https://www.anthropic.com/research/contextual-retrieval",
  "note": "Vendor-reported, measured at the retrieval stage on Anthropic's own datasets."
}
```

Two honest caveats. These are the vendor's own benchmarks, and independent results are mixed: at least one 2026 paper reports only marginal gains from Anthropic-style context, while a physics-documentation assistant paper reported substantial improvement. Run it on your own corpus before committing.

## 5. Graph RAG: relationships instead of just similarity

Graph RAG extracts entities and relationships from your documents with an LLM, builds a knowledge graph, and uses the graph during retrieval. It targets two things vector search is bad at:

- **Multi-hop questions**, where the answer needs a chain of facts across documents.
- **Global questions** like "what are the main themes across these 5,000 reports?", where no top-k set of chunks can represent the whole corpus.

The main families:

- **Microsoft GraphRAG** builds the graph, clusters it into communities, and pre-writes summaries of each community. It is strong for corpus-wide "sensemaking" questions and expensive to index.
- **LazyGraphRAG** (also Microsoft) defers LLM work to query time. Microsoft reports indexing cost identical to vector RAG and about 0.1% of full GraphRAG.
- **LightRAG** (HKU, EMNLP 2025 Findings) combines a graph with vector search and offers dual-level retrieval, specific entities and broad themes, plus incremental updates.
- **HippoRAG / HippoRAG 2** (ICML 2025) builds a graph of extracted facts and uses Personalized PageRank from the query's concepts to spread relevance, aimed at multi-hop recall.

I compare them in detail in [LightRAG vs GraphRAG vs HippoRAG](/blogs/lightrag-vs-graphrag-vs-hipporag). The short version for this overview: graph RAG is powerful on the right question types, adds real operational complexity (indexing cost, graph updates, deletions), and should come after hybrid search, reranking and good chunking, not instead of them.

## 6. Agentic RAG: let the model drive retrieval

In agentic RAG, an LLM decides what to retrieve, evaluates what came back, and retries or decomposes the question if the evidence is weak. Research variants include **Self-RAG** (the model learns to decide when to retrieve and to critique its own output) and **Corrective RAG** (a lightweight evaluator triggers re-retrieval or web search when retrieved documents look unreliable).

The pattern most production systems converge on is not "everything is an agent" but **adaptive routing**: a cheap classifier sends simple questions down a fast path and only complex ones through the expensive loop.

```mermaid
flowchart LR
  Q[User question] --> R{Router}
  R -->|chit-chat or direct| D[Answer directly]
  R -->|factual lookup| H[Hybrid search and rerank]
  R -->|multi-step or analytical| A[Agent loop: plan, retrieve, check, retry]
  H --> G[Generate with citations]
  A --> G
```

In LangGraph this is a conditional edge from a router node:

```python
from langgraph.graph import StateGraph, END

graph = StateGraph(State)
graph.add_node("route", route_question)        # returns "direct" | "lookup" | "agentic"
graph.add_node("lookup", hybrid_search_and_rerank)
graph.add_node("agent", agentic_retrieval_loop)
graph.add_node("answer", generate_with_citations)

graph.set_entry_point("route")
graph.add_conditional_edges("route", lambda s: s["route"],
                            {"direct": "answer", "lookup": "lookup", "agentic": "agent"})
graph.add_edge("lookup", "answer")
graph.add_edge("agent", "answer")
graph.add_edge("answer", END)
```

Agentic loops raise answer quality on hard questions and also raise latency, token cost and the number of ways to fail, so cap the number of steps and log every retrieval decision.

## 7. Open-source stacks worth knowing

- **OpenRAG** (from the Langflow project, and described by IBM as a single-package RAG platform): an open-source platform that bundles Langflow (visual flow builder), Docling (document parsing and chunking) and OpenSearch (hybrid search). Its repository lists agentic workflows with reranking and a built-in MCP server, and a conference talk describes running the whole stack with local models, including in air-gapped environments. It is the closest thing to a batteries-included starting point, with the trade-off of more moving parts than a script.
- **LightRAG:** the lightest way to try graph-enhanced retrieval, with an API for inserting documents and querying in several modes.
- **HippoRAG 2:** the reference implementation for graph-plus-PPR retrieval, popular with researchers.
- **Microsoft GraphRAG:** the original, best for corpus-level summarisation when you can afford indexing.

Check each project's current README before building on it. These repositories move quickly, and the API in a blog post (including this one) goes stale.

## How to know whether any of this worked

Most teams change retrieval architectures without ever measuring retrieval. Build a **golden set first**: 50 to 100 real questions, each labelled with the document or passage that answers it. Then track:

- **Retrieval:** recall@k (is the right chunk in the top k?), MRR and nDCG (is it near the top?).
- **Generation:** faithfulness (is the answer supported by the retrieved text?) and answer relevance. RAGAS is a widely used framework for these.
- **Operations:** p50 and p95 latency, tokens per answer, and cost per 1,000 questions.

Score retrieval and generation separately. A bad answer with good retrieval is a prompt or model problem; a bad answer with bad retrieval is an architecture problem, and the table above tells you which lever to pull.

## A practical order of operations

Not sure where you are? Tick the symptoms you see and this will suggest what to try next:

```widget rag-decision
Interactive: tick the symptoms you see in your RAG system and get a suggested order of upgrades.
```

1. **Build the golden set** and measure the naive baseline.
2. **Add hybrid search**, then re-measure.
3. **Add a reranker** on the top 50 to 100 candidates, then re-measure.
4. **Improve chunking and add context** (structure-aware chunks, parent-child, contextual retrieval).
5. **Add guardrails**: a relevance threshold below which the system says "I don't know" or escalates.
6. **Only then** consider graph RAG if your failures are multi-hop or corpus-wide, and agentic RAG if single-shot retrieval cannot answer the question.

## What I have built, and what I've seen

My RAG work has been in production assistants rather than research benchmarks, so these are lessons from systems with real users.

> [!EXPERIENCE]
> - **A pet-insurance policy and claims assistant** built with LangGraph and ChromaDB, with **Cohere Rerank 3.5** and guardrails in the pipeline. It ended with a **30% retrieval accuracy gain** and fewer support escalations. Our testing team produced a golden dataset, and I used an LLM as a judge to score answers against it. See the [case study](/project/potiki-pet).
> - **A multi-agent supply-chain platform** that combines multi-agent orchestration with RAG over PostgreSQL (pgvector). See [CommandNet AI](/project/commandnet-ai).
> - **An internal sales assistant** with intent classification and automated lead qualification, which is the routing idea from section 6 in its simplest form. See the [case study](/project/cdn-chat-agent).
> - **The knowledge-base module of an air-gapped agent platform** for government use, which I implemented as part of the backend.

Two things I took from that work that the papers don't tell you:

**Graph RAG costs real compute, and it is accurate.** When I compared LightRAG and OpenRAG-style systems against our own architecture of plain retrieval plus a reranker, they were noticeably more expensive to run, but they were also very accurate, more so than what we could get from the basic pipeline. Whether that is worth it is a business decision about your budget and your question types, not a technical one. I go through this in [LightRAG vs GraphRAG vs HippoRAG](/blogs/lightrag-vs-graphrag-vs-hipporag).

**The failure analysis loop matters more than the architecture.** After sessions end, we run post-session analytics: an LLM judges which questions the assistant could answer and which left the user unsatisfied. For the unsatisfying ones, an agent also judges whether the retrieved passages were relevant. If they were not, we flag it as a gap in the knowledge base, not a model problem, and the content gets fixed. That loop is how a RAG system keeps improving on the use cases people actually bring. I write about it in [how to evaluate a RAG system](/blogs/rag-evaluation-golden-set-llm-judge).

## Frequently asked questions

### Do I need a vector database for RAG?

Not always. Postgres with pgvector, OpenSearch or Elasticsearch handle vectors alongside keyword search, which is exactly what hybrid retrieval wants. A dedicated vector database earns its place at larger scale or with specialised filtering needs.

### What is the difference between GraphRAG and vector RAG?

Vector RAG retrieves chunks that are semantically similar to the question. Graph RAG also retrieves through entities and relationships extracted from the corpus, which helps with multi-hop and corpus-wide questions at a higher indexing and maintenance cost.

### Which reranker should I use?

There is no universally best one. Start with a strong open model such as `bge-reranker-v2-m3` or Qwen3-Reranker, or a managed API, and compare two or three on your own question set. Domain matters more than leaderboard position.

### Is agentic RAG better than normal RAG?

For questions that need several lookups, yes. For simple lookups it is slower and more expensive for no gain, which is why most systems route between a fast path and an agentic path.

## Sources and further reading

- [LightRAG: Simple and Fast Retrieval-Augmented Generation](https://arxiv.org/abs/2410.05779) (EMNLP 2025 Findings)
- [From RAG to Memory: Non-Parametric Continual Learning for Large Language Models](https://arxiv.org/abs/2502.14802) (HippoRAG 2, ICML 2025)
- [LazyGraphRAG: Setting a new standard for quality and cost](https://www.microsoft.com/en-us/research/blog/lazygraphrag/) (Microsoft Research)
- [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval) (Anthropic)
- [When to use Graphs in RAG: A Comprehensive Analysis for Graph Retrieval-Augmented Generation](https://arxiv.org/abs/2506.05690)
- [OpenRAG on GitHub](https://github.com/langflow-ai/openrag)
