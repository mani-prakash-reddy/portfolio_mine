# LightRAG vs GraphRAG vs HippoRAG: Which Graph RAG Should You Use?

Graph RAG has gone from research curiosity to a standard option in the RAG toolbox, and there are now several serious open-source implementations competing for the same job. If you have searched for "LightRAG vs GraphRAG" or "HippoRAG vs LightRAG", you have probably found a lot of confident headlines and very little agreement.

This post compares **Microsoft GraphRAG**, **LazyGraphRAG**, **LightRAG** and **HippoRAG 2**: how each one actually works, what it costs, which question types it helps, and how to choose between them for your own data. It is built from the original papers, official documentation, independent benchmarks, what practitioners say about running these systems, and my own experience comparing graph-based retrieval against a conventional retrieve-and-rerank pipeline. I flag which is which, because the honest answer to "which is best" is that it depends on your corpus, your questions and your budget.

If you are new to the broader landscape, start with the overview of [RAG architectures](/blogs/rag-architectures-explained) first, because graph RAG is rarely the right first step.

## What graph RAG does differently

Plain vector RAG retrieves chunks that look like the question. Graph RAG adds an indexing step where an LLM reads the corpus and extracts **entities** (people, products, suppliers, clauses) and **relationships** between them, building a knowledge graph. Retrieval can then follow relationships instead of only similarity.

That helps in two situations:

- **Multi-hop questions**, where the answer is spread across documents. "Which of our suppliers are affected by the closure of this port, and which of them also supply our largest customer?"
- **Global questions** about the whole corpus. "What are the recurring themes in these customer complaints?" No set of top-k chunks can summarise 5,000 documents.

The price is the indexing step: an LLM call per chunk (or more), a graph to store and update, and new ways to fail. The four systems below differ mainly in how they manage that price.

## Microsoft GraphRAG

GraphRAG, from Microsoft Research ([From Local to Global](https://arxiv.org/abs/2404.16130)), is the system that popularised the approach.

**How it works.** An LLM extracts entities and relationships from every chunk. The graph is clustered into hierarchical **communities** with the Leiden algorithm, and an LLM writes a summary for each community. At query time there are two modes:

- **Local search** starts from entities relevant to the question and pulls in their neighbours, relationships and source text.
- **Global search** answers corpus-wide questions by map-reducing over the community summaries.

**Strengths.** Global search is genuinely different from anything vector RAG can do. If your users ask "what are the main themes across everything", this is the architecture designed for it.

**Costs.** It is the most expensive of the four to index, because extraction runs over every chunk and then summaries are generated for every community. Re-indexing after changes is the other pain point.

## LazyGraphRAG

LazyGraphRAG is Microsoft's answer to the indexing cost. Instead of summarising up front, it does only cheap, LLM-free processing at index time and defers LLM work to query time, focused on the parts of the corpus a question actually touches.

Microsoft's announcement reports that its indexing cost is **identical to vector RAG and about 0.1% of full GraphRAG**, and that at roughly 4% of the query cost of GraphRAG global search it outperformed the competing methods in their tests. These are vendor-reported numbers on Microsoft's benchmarks, so treat them as a strong signal and not a guarantee. The design idea, doing less work before you know the question, is the important part and it is worth borrowing even if you never use the library.

## LightRAG

LightRAG, from the University of Hong Kong ([paper](https://arxiv.org/abs/2410.05779), EMNLP 2025 Findings), takes a lighter path.

**How it works.** It extracts entities and relations into a graph and also keeps vector embeddings for entities, relations and chunks. Retrieval is **dual-level**:

- **Low-level** retrieval targets specific entities and their relationships ("What does supplier X ship?").
- **High-level** retrieval targets broader topics and themes ("What are the main logistics risks?").

It supports **incremental updates**: new documents are merged into the existing graph instead of forcing a rebuild, which matters a great deal for corpora that change.

**What people report.** Secondary benchmark write-ups consistently describe LightRAG indexing several times faster than methods that run heavy per-chunk extraction, and many practitioner blogs call it the best cost-to-quality compromise. One widely repeated claim is that it delivers 70 to 90% of GraphRAG's quality at around 1% of the cost. I could not trace that to a controlled study, so I would not plan around it.

**Watch out for.** An arXiv study on document deletion in graph RAG reported that LightRAG's default file-based storage slowed down on incremental inserts, which is a reminder to use a real storage backend in production rather than the default.

Here is the general shape of using it. The API changes between releases, so treat this as a sketch and check the README:

```python
from lightrag import LightRAG, QueryParam

rag = LightRAG(
    working_dir="./rag_storage",
    llm_model_func=my_llm,          # your LLM wrapper
    embedding_func=my_embedder,     # your embedding wrapper
)

await rag.initialize_storages()      # required in recent releases
await rag.ainsert(open("report.txt").read())

# modes include naive, local, global and hybrid
answer = await rag.aquery(
    "Which suppliers are exposed to the port closure?",
    param=QueryParam(mode="hybrid"),
)
```

## HippoRAG and HippoRAG 2

HippoRAG ([NeurIPS 2024](https://arxiv.org/abs/2405.14831)) and HippoRAG 2 ([ICML 2025](https://arxiv.org/abs/2502.14802)) come from Ohio State and take inspiration from how the hippocampus indexes memory.

**How it works.** An LLM extracts facts as triples (OpenIE-style) to build a graph. At query time it identifies the concepts in the question and runs **Personalized PageRank (PPR)** from those nodes, so relevance spreads along the graph's edges and surfaces passages connected to several of the query's concepts at once. HippoRAG 2 improves on the original by putting the passages themselves into the graph and using the LLM more effectively online (an embedding model scores passages and triples to pick the seed nodes, and an LLM filters the top triples). The authors report gains over standard RAG on factual, sense-making and associative-memory tasks.

**Strengths.** Multi-hop recall. PPR is a natural fit for "connect these facts" questions, and it is the system most often recommended when multi-hop reasoning is the whole point.

**Watch out for.** Per-chunk LLM extraction makes indexing slower and more expensive than LightRAG. The same document-deletion study reported that HippoRAG 2 aborted its entire indexing run when 24 of 11,402 extraction outputs were malformed JSON. That is one study's experience, not a universal result, but it points at a real production requirement: **any pipeline that depends on an LLM emitting structured output needs retries and per-chunk failure handling.**

> [!SUMMARY]
> - **LightRAG** is the practical default: cheap-ish to index, supports incremental updates, good for entity-centric and thematic questions.
> - **GraphRAG** is for corpus-wide "what are the themes" questions on a stable corpus, and costs the most. **LazyGraphRAG** defers that cost.
> - **HippoRAG 2** is built for multi-hop recall, with heavier indexing and a fragile extraction step.
> - In my experience all of them cost more compute than a well-tuned retrieve-and-rerank pipeline, and they were more accurate. Whether that is worth it depends on your question types.

## Side-by-side comparison

| | GraphRAG | LazyGraphRAG | LightRAG | HippoRAG 2 |
| --- | --- | --- | --- | --- |
| Core idea | Graph, communities, community summaries | Defer LLM work to query time | Graph plus vectors, dual-level retrieval | Triple graph plus Personalized PageRank |
| Indexing cost | Highest | Same as vector RAG (per Microsoft) | Moderate | High (per-chunk extraction) |
| Corpus-wide questions | Excellent (global search) | Strong (per Microsoft) | Good (high-level mode) | Not its focus |
| Multi-hop questions | Good | Good | Good | Excellent (reported) |
| Updating the index | Heavy to rebuild; check current tooling | Cheap to re-index (per Microsoft) | Incremental inserts built in | Possible; extraction cost applies to new text |
| Maintained by | Microsoft Research | Microsoft Research | HKU (HKUDS) | OSU NLP group |
| Best for | Theme and summary questions over a stable corpus | Same questions on a budget | Fast, practical graph RAG that updates | Multi-hop reasoning over passages |

## What the cost difference looks like

Microsoft's own figures for LazyGraphRAG make the point that *when* you spend the LLM budget matters as much as how much:

```chart
{
  "title": "Cost relative to full GraphRAG",
  "subtitle": "Microsoft's reported figures for LazyGraphRAG (log scale)",
  "scale": "log",
  "max": 100,
  "data": [
    { "label": "Full GraphRAG indexing", "value": 100, "display": "100%" },
    { "label": "LazyGraphRAG query vs GraphRAG global search", "value": 4, "display": "about 4%" },
    { "label": "LazyGraphRAG indexing (same as vector RAG)", "value": 0.1, "display": "about 0.1%" }
  ],
  "source": "Microsoft Research, LazyGraphRAG",
  "sourceUrl": "https://www.microsoft.com/en-us/research/blog/lazygraphrag/",
  "note": "Vendor-reported on Microsoft's benchmarks. The indexing and query figures measure different things."
}
```

There is a catch on the query side. The AWS open-source write-up on running GraphRAG and LightRAG together argues the two are opposite bets: GraphRAG spends its reasoning once at indexing time so queries stay cheap, while LightRAG keeps indexing cheap and does more work when the question arrives. It also notes that in the benchmarks it cites, LightRAG's modes carried the highest per-query cost of the strategies that compete on accuracy. Cheap to index is not the same as cheap to run.

## Why "which is best" has no clean answer

When I looked for independent comparisons, the results disagreed. Different benchmarks put different systems on top, and the gap often reversed with the task type. In one multimodal, layout-heavy benchmark (TopoGraphRAG-Bench), HippoRAG fell from 0.90 on single-hop text questions to 0.17 on a multimodal bridging task, while LightRAG fell from 0.71 to 0.30. Methods tuned on clean text can degrade sharply on tables, figures and scanned layouts, which matters if your corpus is PDFs rather than articles.

There is also a more basic question of whether you need a graph at all. A 2025 study titled [When to use Graphs in RAG](https://arxiv.org/abs/2506.05690) investigates exactly that, and it is worth reading before you commit, because a well-tuned hybrid search with reranking beats a poorly tuned graph on many workloads.

## What practitioners say

I looked for first-hand reports, and they are thinner than the marketing. I could not search Reddit directly, so this draws on Hacker News threads, engineering blogs and vendor write-ups. Take it as a sample of opinion, not a survey.

- **"Is anyone deploying GraphRAG in prod?"** The [Hacker News thread](https://news.ycombinator.com/item?id=41597587) lists the recurring pain points: a poorly defined knowledge graph, the need to split big graphs into per-domain ones, and per-user memory.
- **GraphRAG is a data-modelling problem.** An author describing an [11-step production GraphRAG pipeline](https://news.ycombinator.com/item?id=47639059) found the hard part was not retrieval but enforcing a strict ontology and deduplicating and normalising entities.
- **Skeptics question the "graph".** One commenter in a [late-2024 thread](https://news.ycombinator.com/item?id=42547133) argues that GraphRAG builds a graph of document snippets with semantic links rather than extracting real facts, though LightRAG gets a passing "pretty good".
- **Production evidence for LightRAG is thin.** A [Neo4j engineer's walk-through of LightRAG](https://neo4j.com/blog/developer/under-the-covers-with-lightrag/) says there are currently no production-level statistics showing meaningful real-world improvement in enterprise settings.
- **Storage defaults.** Write-ups note that LightRAG's README says its default file-based storage is not for production and recommends a database such as PostgreSQL, and that frequently edited documents mean repeated delete-and-reinsert.
- **Entity resolution is where it silently fails.** Several blogs make this point; one of them is a [Towards Data Science piece on cost-efficient GraphRAG](https://towardsdatascience.com/graphrag-in-practice-how-to-build-cost-efficient-high-recall-retrieval-systems/), which also notes that alphanumeric entities that break vector search are a case where graph context genuinely helps.

The pattern across these: people who got value from graph RAG had a well-defined entity model and multi-hop or thematic questions. People who struggled had messy entities and mostly lookup questions.

## When you probably should not use graph RAG

- **Your questions are mostly lookups.** "What is the claim limit on plan X?" is a retrieval-and-rerank problem, not a graph problem.
- **You have not tried hybrid search, reranking and contextual chunks.** They are cheaper and fix the most common failures. See [hybrid search, contextual retrieval and reranking](/blogs/contextual-retrieval-hybrid-search-reranking).
- **Your documents change constantly** and you cannot afford re-extraction. Prefer an incremental design like LightRAG, or skip graphs.
- **You need exact deletion and per-user permissions.** Deleting a document from a graph means removing its entities, edges and summaries without leaving traces. This is hard in every system above and is an active research area. In regulated or multi-tenant environments, that requirement can decide the architecture for you.
- **Your corpus is layout-heavy** (scans, tables, forms). Entity extraction quality drops, and everything downstream inherits the errors.

## How to run your own bake-off

Since public numbers disagree, the reliable way to choose is a small experiment on your data:

1. **Sample your corpus.** 200 to 500 representative documents is enough to learn from.
2. **Write three kinds of questions**, around 30 each: simple lookups, multi-hop questions, and corpus-wide questions. Label the evidence for each.
3. **Run three systems:** your tuned hybrid-plus-rerank baseline, LightRAG, and one of HippoRAG 2 or GraphRAG depending on whether multi-hop or global questions dominate.
4. **Measure per question type**, not just overall: recall of the evidence, answer faithfulness and correctness.
5. **Record the operational numbers:** indexing time and LLM cost, p95 query latency, cost of adding 100 new documents, and what happens when you delete one.
6. **Count failures**, including how each system behaves when the LLM returns malformed output during extraction.

If the graph system does not beat your baseline on at least one question type you care about, you have saved yourself a lot of complexity.

## My take

> [!EXPERIENCE]
> I compared graph-based retrieval (LightRAG and OpenRAG-style stacks) against the architecture we had built ourselves: plain retrieval plus a reranker. Two things stood out. **They cost noticeably more compute**, at indexing time and at query time. And **they were very accurate**, more accurate than the basic pipeline we could build. Both are true at once, and that is the whole decision.

How I would use that in practice:

- **Treat it as a cost-versus-accuracy trade, not a quality ranking.** If the extra accuracy lands on questions your users actually ask and the compute bill is acceptable, graph methods earn their place. If most questions are lookups, a tuned retrieve-and-rerank pipeline gets you most of the way for a fraction of the compute. In one of my projects, reranking and guardrails alone gave a 30% retrieval accuracy gain, with no graph involved. See the [pet-insurance assistant case study](/project/potiki-pet).
- **Start with LightRAG as the graph baseline** because it indexes incrementally, and add GraphRAG-style summaries only if corpus-wide questions matter, and HippoRAG 2 only if multi-hop recall is the main failure.
- **Measure with your own golden set and an LLM judge.** In our case the testing team built the golden dataset, and I used an LLM as a judge to score answers. Public benchmarks disagree too much to decide for you. See [how to evaluate a RAG system](/blogs/rag-evaluation-golden-set-llm-judge).
- **Write down deletion and permission requirements before choosing**, not after. This is where graph indexes get hard.

## Frequently asked questions

### Is LightRAG better than GraphRAG?

It depends on the question type. LightRAG is cheaper to index and supports incremental updates; GraphRAG's global search is designed for corpus-wide summary questions that LightRAG's high-level mode only partly covers. Test both on your own questions.

### What is the difference between GraphRAG and LazyGraphRAG?

GraphRAG does its expensive LLM summarisation at indexing time. LazyGraphRAG defers LLM work to query time, which Microsoft reports brings indexing cost to the level of vector RAG.

### Is HippoRAG better for multi-hop questions?

It is designed for them, and the authors and several independent write-ups report strong multi-hop recall. Its indexing is more expensive, and one benchmark found it weak on multimodal tasks.

### Can I run graph RAG without a graph database?

Yes. LightRAG and others can use file-based or relational storage, but follow the project's guidance on production storage backends, since defaults aimed at quick starts can become bottlenecks.

## Sources and further reading

- [From Local to Global: A Graph RAG Approach to Query-Focused Summarization](https://arxiv.org/abs/2404.16130) (Microsoft GraphRAG)
- [LazyGraphRAG: Setting a new standard for quality and cost](https://www.microsoft.com/en-us/research/blog/lazygraphrag/)
- [LightRAG: Simple and Fast Retrieval-Augmented Generation](https://arxiv.org/abs/2410.05779)
- [HippoRAG (NeurIPS 2024)](https://arxiv.org/abs/2405.14831) and [HippoRAG 2: From RAG to Memory](https://arxiv.org/abs/2502.14802)
- [When to use Graphs in RAG: A Comprehensive Analysis for Graph Retrieval-Augmented Generation](https://arxiv.org/abs/2506.05690)
- [TopoGraphRAG-Bench: Evaluating Multimodal GraphRAG on Layout-Grounded Evidence Reasoning](https://arxiv.org/abs/2610.09360)
- [Lightfoot: Graph RAG with Exact, Model-Free Document Deletion](https://arxiv.org/abs/2611.11010)
