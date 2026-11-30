# Agentic RAG with LangGraph: Routing, Grading and Self-Correction in Production

Standard RAG makes one retrieval call and hopes for the best. **Agentic RAG** lets the model decide what to retrieve, check whether what came back is any good, and try again if it is not. Done well, it answers questions that single-shot retrieval cannot. Done carelessly, it triples your latency and your token bill for questions that never needed it.

This post covers the patterns that matter (routing, retrieval grading, query rewriting, decomposition), a complete LangGraph implementation of the core loop, and the production concerns people tend to learn the hard way: step caps, cost, observability and evaluation.

> [!SUMMARY]
> - Don't make everything an agent. **Route**: simple questions take a fast path, only complex ones get the loop.
> - The core loop is **retrieve → grade → (rewrite and retry) → generate**, with a hard cap on iterations.
> - The same "grade the retrieval" idea is also a powerful **offline** tool: use it to find knowledge-base gaps after sessions.
> - Log every retrieval decision. An agent you can't trace is an agent you can't fix.

## What makes RAG "agentic"

In plain RAG the pipeline is fixed: embed, retrieve, generate. In agentic RAG some of those decisions move into the model:

- **Whether to retrieve at all.** "Thanks!" and "What is 2+2?" do not need your knowledge base.
- **What to retrieve.** The question may need rewriting, or splitting into sub-questions.
- **Whether the result is good enough.** If the passages look irrelevant, search again with a different query, or give up honestly.
- **Where to retrieve from.** Different tools for different sources: the policy index, a SQL database, a web search.

Research versions of these ideas have names. **Self-RAG** trains a model to decide when to retrieve and to critique its own output. **Corrective RAG (CRAG)** adds a lightweight evaluator that scores retrieved documents and triggers re-retrieval or a web search when they look unreliable. You do not need either paper's exact method to use the idea: an LLM grading step in a loop gets you most of the way.

## Step 1: route before you loop

The single most important design decision is **adaptive routing**. A cheap classifier (a small LLM call or even a rules-plus-embeddings check) decides which path a question takes:

```mermaid title="Adaptive routing: only hard questions pay for the agent loop"
flowchart LR
  Q[Question] --> R{Router}
  R -->|chit-chat, direct| D[Answer directly]
  R -->|single fact| L[Hybrid search and rerank]
  R -->|multi-step or analytical| A[Agent loop]
  L --> G[Generate with citations]
  A --> G
  D --> OUT[Response]
  G --> OUT
```

Routing by **intent** is the simplest and most reliable form. In my own projects an intent classification step in front of the assistant decides how to treat each message, and the sales assistant, which classifies intent and qualifies leads automatically, is exactly this pattern in its simplest form.

## Step 2: the core loop in LangGraph

LangGraph models the loop as a graph with explicit state, which is what makes it debuggable. Here is the shape of a retrieve, grade, rewrite-and-retry loop with a hard iteration cap:

```python
from typing import TypedDict, Literal
from langgraph.graph import StateGraph, START, END

MAX_ATTEMPTS = 3

class RagState(TypedDict):
    question: str
    query: str                 # the (possibly rewritten) search query
    documents: list[str]
    relevant: bool
    attempts: int
    answer: str

def retrieve(state: RagState) -> dict:
    docs = hybrid_search_and_rerank(state["query"])      # your retrieval stack
    return {"documents": docs, "attempts": state["attempts"] + 1}

def grade(state: RagState) -> dict:
    verdict = llm_json(GRADER_PROMPT.format(
        question=state["question"], documents="\n\n".join(state["documents"])
    ))
    return {"relevant": verdict["relevant"]}

def rewrite(state: RagState) -> dict:
    new_query = llm(REWRITE_PROMPT.format(
        question=state["question"], previous_query=state["query"]
    ))
    return {"query": new_query}

def generate(state: RagState) -> dict:
    if not state["relevant"]:
        return {"answer": "I couldn't find that in the documents."}   # honest give-up
    return {"answer": llm(ANSWER_PROMPT.format(
        question=state["question"], context="\n\n".join(state["documents"])))}

def route_after_grade(state: RagState) -> Literal["generate", "rewrite"]:
    if state["relevant"] or state["attempts"] >= MAX_ATTEMPTS:
        return "generate"
    return "rewrite"

graph = StateGraph(RagState)
graph.add_node("retrieve", retrieve)
graph.add_node("grade", grade)
graph.add_node("rewrite", rewrite)
graph.add_node("generate", generate)

graph.add_edge(START, "retrieve")
graph.add_edge("retrieve", "grade")
graph.add_conditional_edges("grade", route_after_grade)
graph.add_edge("rewrite", "retrieve")
graph.add_edge("generate", END)

app = graph.compile()
result = app.invoke({"question": q, "query": q, "documents": [], "relevant": False, "attempts": 0, "answer": ""})
```

Three details here do most of the work:

- **`MAX_ATTEMPTS` is a hard cap.** Without it a stubborn question loops until it hits a rate limit. Two or three rounds is plenty.
- **The honest give-up path.** When retrieval never becomes relevant, the answer is "I couldn't find that", not a hallucination built from bad context.
- **State is explicit.** Every node reads and writes named fields, so any run can be replayed and inspected step by step.

## Step 3: the grader prompt is where quality lives

The grader decides whether to loop, so it deserves care:

```python
GRADER_PROMPT = """You decide whether retrieved passages can answer a question.

Question: {question}

Passages:
{documents}

Return JSON: {{"relevant": true/false, "reason": "one sentence"}}.
Answer true only if the passages contain the information needed to answer.
Passages that are merely on the same topic are NOT relevant."""
```

The last line matters: LLM graders are generous by default, and "same topic" is the most common false positive. If you can, calibrate the grader against a set of human-labelled question-passage pairs, the same way you would calibrate an answer judge (see [how to evaluate a RAG system](/blogs/rag-evaluation-golden-set-llm-judge)).

A cheaper variant: skip the LLM grader and use the **reranker score** as the relevance signal, retrying only when the top score is below a threshold. It costs milliseconds, not an LLM call.

## Step 4: decomposition for multi-part questions

Some questions need several lookups: "Compare the waiting periods and claim limits of the basic and premium plans." One query will retrieve a muddle. Decompose first, retrieve per sub-question, then synthesise:

```python
def decompose(state):
    subs = llm_json(DECOMPOSE_PROMPT.format(question=state["question"]))["sub_questions"]
    return {"sub_questions": subs[:4]}          # cap the fan-out

def retrieve_each(state):
    return {"evidence": {s: hybrid_search_and_rerank(s) for s in state["sub_questions"]}}
```

Cap the fan-out. Four sub-questions is a lot of retrieval and a lot of context to synthesise from.

## The offline version of the same idea

The grading step is not only useful inside the live loop. After sessions end, I run the same kind of check offline: an agent looks at what was retrieved for the questions that left users unsatisfied and judges whether it was relevant. If it was not, that is flagged as a **knowledge-base gap**, which tells the content owners what documentation is missing. Running the judgement offline costs nothing at answer time and produces a prioritised to-do list. It is the cheapest "agentic" feature you can add to a RAG system.

> [!EXPERIENCE]
> In my deployments the post-session analytics loop, where an LLM judges which questions were answered and an agent judges retrieval relevance for the unsatisfying ones, has been one of the most useful pieces: it improves the knowledge base itself, which fixes the problem for every future user and not just the one conversation.

## Production concerns

### Latency and cost

Every loop iteration adds a retrieval, a grading call and possibly a rewrite. Budget for it:

- **Route first** so the average question stays on the fast path.
- **Use small, fast models for routing, grading and rewriting**, and keep the big model for the final answer.
- **Stream the final answer**, so perceived latency is the time to the first token.
- **Track tokens per answer and p95 latency by route**, not just overall.

### Observability

An agent's behaviour is a trajectory, not a single call. Log, per request: the route taken, each query, what was retrieved with scores, each grader verdict, the number of attempts, and the final answer. When a user complains, you want to replay exactly what the agent saw and decided. LangGraph's explicit state makes this natural; tracing tools such as LangSmith make it visual.

### Evaluation

Evaluate the **trajectory**, not just the answer: did it route correctly, did retrieval improve across attempts, did it give up when it should have, how many steps did it take. Add agentic questions (multi-hop, multi-part, unanswerable) to your golden set, and compare against the plain retrieve-and-rerank baseline so you can see what the loop is actually buying you.

### Failure modes to design for

- **Infinite or long loops:** the hard cap.
- **Over-generous grader:** the loop never retries and you've added latency for nothing.
- **Over-strict grader:** the loop always retries, burning tokens.
- **Query drift:** rewrites that wander away from the user's intent. Always pass the original question to the rewriter and the generator.
- **Compounding errors:** each LLM step can be wrong. Prefer fewer, simpler steps.

## When agentic RAG is worth it

Use it when single-shot retrieval measurably fails on questions your users really ask: multi-part comparisons, questions that need information from several sources, or ambiguous questions that benefit from a clarifying rewrite. Skip it when most questions are direct lookups. A well-tuned [hybrid search plus reranker](/blogs/contextual-retrieval-hybrid-search-reranking) answers those faster and cheaper, and the [architecture overview](/blogs/rag-architectures-explained) covers where each approach fits.

## Frequently asked questions

### What is the difference between RAG and agentic RAG?

Plain RAG runs a fixed retrieve-then-generate pipeline. Agentic RAG lets an LLM decide whether to retrieve, what to retrieve, whether the results are good enough, and whether to retry.

### Is agentic RAG slower?

For hard questions it is slower because it makes several LLM and retrieval calls. That is why most systems route simple questions to a fast path and only use the agent loop when needed.

### Do I need LangGraph for agentic RAG?

No, but an explicit graph with typed state makes loops, caps and replays much easier than a hand-rolled while loop. Other frameworks can do it too.

### How do I stop an agent from looping forever?

Put a hard cap on iterations in the graph itself, and give the agent an honest "I couldn't find that" exit.

## Further reading

- [Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection](https://arxiv.org/abs/2310.11511)
- [Corrective Retrieval Augmented Generation](https://arxiv.org/abs/2401.15884)
- [LangGraph documentation](https://langchain-ai.github.io/langgraph/)
