# Air-Gapped RAG and AI Agents: Building for Government and Regulated Environments

Most RAG and agent tutorials assume a world of hosted APIs: call a model endpoint, call an embedding endpoint, call a reranker, log to a SaaS dashboard. Government, defence and many regulated industries cannot do that. Their data cannot leave the building, and in the strictest cases the building has **no connection to the internet at all**.

Building for that world changes nearly every component choice. This post covers what "air-gapped" actually means, the reference architecture that results, the decisions that are different (models, embeddings, rerankers, updates, observability), and what I learned working on an air-gapped no-code agent platform for government use. I have kept it to what is public and generally applicable.

> [!SUMMARY]
> - **Air-gapped is stricter than "on-premise"**: no path to the public internet, so models, packages and updates all arrive on controlled media.
> - Every hosted component needs a **local equivalent**: LLM runtime, embeddings, reranker, vector store, parser and observability.
> - **Bring-your-own-model** (BYOK in hosted settings) becomes "bring your own *endpoint*", and the platform must stay model-neutral.
> - The hard parts are rarely the AI: it's **updates, supply chain, evaluation and operations** without the internet.

## What "air-gapped" really means

The terms get blurred, but they are not the same:

- **Cloud, with a privacy promise.** Data goes to a vendor under contract.
- **Private cloud or VPC.** Isolated network, but still connected to a provider's infrastructure.
- **On-premise.** Hardware in your own data centre, but possibly with outbound internet access.
- **Air-gapped.** No network path to the public internet at all. Models, software and updates are brought in through controlled processes, often secure physical media.

Several sources in this space make the same point about why the distinction matters in regulated settings: in some regulatory frameworks, even sending a query to an isolated vendor deployment can count as a data transfer, which is why organisations insist on the strict version. For public-sector and defence workloads the question is not "is the vendor trustworthy" but "does the data ever leave", and the answer has to be provably no.

## The reference architecture

The common pattern in public reference architectures is a self-contained enclave: a local model runtime, a local vector store and an application layer, with nothing calling out.

```mermaid title="An air-gapped RAG and agent stack: everything inside the enclave"
flowchart TB
  subgraph Enclave[Air-gapped enclave: no internet access]
    direction TB
    UI[Agent UI and API gateway] --> ORCH[Workflow and agent engine]
    ORCH --> LLM[Local LLM runtime: open-weight models]
    ORCH --> RET[Retrieval service]
    RET --> EMB[Local embedding model]
    RET --> VDB[(Vector and keyword store)]
    RET --> RR[Local reranker]
    ORCH --> TOOLS[Connectors and MCP servers to internal systems]
    ING[Document ingestion: parsing, chunking, indexing] --> VDB
    OBS[Logs, traces and evaluation: self-hosted]
  end
  MEDIA[Controlled media: signed model weights, packages, updates] -.->|import after review| Enclave
```

## Component by component

### The LLM: open weights, served locally

You cannot call a hosted API, so you serve open-weight models yourself. In practice that means:

- A **serving runtime** that handles batching and quantisation. vLLM and similar servers are the usual choices, and INT8 or lower-precision quantisation is how teams fit capable models onto the GPUs they have.
- **A model-neutral abstraction.** Models improve every few months. If your agents hard-code one model's quirks (tool-calling format, context length, prompt style), every upgrade becomes a project.
- **Licence review.** "Open weights" is not one licence. Check commercial and government use terms before standardising.
- **Smaller models plus better retrieval.** Local models are usually smaller than frontier APIs, which makes everything in the RAG pipeline (reranking, good chunking, grounding) matter *more*, not less.

### Embeddings and rerankers: also local

The pattern from my other posts still applies, with a twist: no hosted embedding API and no managed reranker. Use self-hosted embedding models, and a **local cross-encoder reranker** (for example the BGE or Qwen3 reranker families) in place of a managed reranking API. [Hybrid search plus reranking](/blogs/contextual-retrieval-hybrid-search-reranking) is, if anything, *more* valuable here because it lets a smaller generator model do well.

### Vector and keyword store

Pick storage you can run and patch yourself and that handles hybrid search: OpenSearch or Elasticsearch, Postgres with pgvector and full-text search, or a self-hosted vector database. Fewer distinct systems means fewer things to secure, back up and upgrade inside the enclave.

### Document parsing

Government corpora are full of scanned PDFs, tables and forms. You need a **local document parsing and OCR stack** (open-source parsers such as Docling are an example) because cloud OCR is out. Parsing quality sets the ceiling for everything downstream.

### Observability and evaluation

No SaaS tracing means self-hosted logging and tracing, and an evaluation loop that runs inside the enclave too: your golden set, your judge model (a local one), and your post-session analytics all need a home there. See [how to evaluate a RAG system](/blogs/rag-evaluation-golden-set-llm-judge).

## What gets harder, and is rarely discussed

### Getting things in: the supply chain

With no internet, every dependency is a controlled import:

- **Offline package mirrors** for Python wheels, container images and OS packages, with pinned versions.
- **Model weights as artefacts**, checksummed and signed, moved through a review and import process.
- **Software bills of materials (SBOMs)** so security teams can review what is inside.
- **Reproducible builds**, because you cannot just `pip install` your way out of a problem on a Friday afternoon.

### Updates and drift

A model or index that cannot be updated casually needs a deliberate release process: versioned artefacts, staged rollout inside the enclave, and rollback. Knowledge bases change too, so ingestion pipelines need to run offline and incrementally.

### Evaluation without the internet

Many "LLM-as-judge" setups quietly assume a frontier API as the judge. Inside the gap you need a **local judge model**, and you should calibrate it against human labels because a smaller judge is a weaker one.

### Access control and deletion

Government data comes with permissions and retention rules. Enforce permissions as **metadata filters at retrieval time**, which is simple and auditable. Be cautious with indexing approaches that mix content across documents (graph indexes in particular) because **exact deletion** of a document's traces is hard, and it may be a legal requirement.

### Debugging blind

You cannot paste a stack trace into a search engine or an AI assistant from inside the enclave. Invest early in good local logging, runbooks and documentation.

## Bring-your-own-model, in an air-gapped world

In hosted products, "BYOK" means customers supply their own API keys for the model providers they prefer. In an air-gapped deployment the equivalent is **bring your own endpoint**: each entity runs its own models inside its own boundary, and the platform needs to talk to whatever it runs.

> [!EXPERIENCE]
> I am part of the core team building an **air-gapped no-code agent builder** for UAE government entities. I built the **backend workflow execution engine**: graph-based workflows with state-machine and multi-agent orchestration patterns, plus **BYOK for LLMs** and the **knowledge-base, connector and MCP management** modules. The design constraint that shapes everything is that there are no external services to lean on, so each of those pieces has to work against whatever the entity runs locally.

That experience is why I keep returning to a few principles: keep the model layer abstract, keep storage boring and self-hostable, and treat evaluation and operations as first-class features instead of afterthoughts.

## A short checklist

- Is **every** runtime dependency available offline, with pinned versions and checksums?
- Can you **swap the LLM** without touching agent code?
- Do your **embeddings, reranker and parser** all run locally?
- Do **logging, tracing and evaluation** run inside the boundary?
- Are **permissions enforced at retrieval time**, and do you know how deletion works in each index?
- Do you have a **documented, rehearsed update and rollback** procedure?
- Is there a **calibrated local judge** for evaluation?

## Frequently asked questions

### What is the difference between on-premise and air-gapped AI?

On-premise means hardware you control, but it may still have outbound internet access. Air-gapped means no path to the public internet at all, so models, software and updates are brought in through controlled processes.

### Can you run RAG fully offline?

Yes. You need local equivalents for the LLM, embeddings, reranker, vector store, document parser and observability. Retrieval quality matters even more because local models are typically smaller.

### Which open-source stacks help?

Open-source RAG platforms such as OpenRAG describe running the whole stack with local models, including document parsing, in air-gapped environments. Check any project's offline story before committing, since many assume hosted services by default.

### How do you update models in an air-gapped environment?

Through a controlled import process: signed, checksummed artefacts moved on approved media, staged rollout, and rollback. Treat it like any release process, with the internet removed.

## Further reading

- [Air-gapped AI: deploying enterprise LLMs in highly regulated industries](https://www.truefoundry.com/blog/air-gapped-ai-deploying-enterprise-llms-in-highly-regulated-industries) (TrueFoundry, vendor)
- [On-premise AI architecture: complete enterprise deployment guide for 2026](https://dev.to/jaipalsingh/on-premise-ai-architecture-complete-enterprise-deployment-guide-for-2026-3ge7)
- [OpenRAG on GitHub](https://github.com/langflow-ai/openrag)
