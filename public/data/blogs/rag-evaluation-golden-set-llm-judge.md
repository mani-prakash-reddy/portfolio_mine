# How to Evaluate a RAG System: Golden Sets, LLM-as-Judge and Post-Session Analytics

Most RAG teams ship a pipeline, try twenty questions by hand, and call it good. Then a user finds the failure the twenty questions did not cover, and nobody can say whether the next change makes things better or worse. Evaluation is the part of RAG that turns changes into progress, and it is also the part most often skipped.

This guide lays out the evaluation setup I use for production RAG assistants: a **golden dataset** built with the people who know the domain, **LLM-as-judge** scoring for answer quality, **retrieval metrics** that tell you where a failure happened, and a **post-session analytics loop** that finds the questions you did not think to test. It combines what is standard in the field with what has worked in my own projects.

> [!SUMMARY]
> - Score **retrieval and generation separately**, or you cannot tell which one to fix.
> - Get the **golden dataset from domain people** (in my case, the testing team), not from the developers who wrote the pipeline.
> - **LLM-as-judge** scales evaluation, but needs a rubric, a calibration pass against human labels, and a known bias list.
> - **Post-session analytics** closes the loop: judge real conversations, and flag irrelevant retrieval as a **knowledge-base gap** rather than a model bug.

## Why "it looks good" fails

A RAG answer can be wrong for at least four different reasons, and each needs a different fix:

1. **Retrieval missed the evidence** (it was never in the top k).
2. **Retrieval found it but ranked it too low** (it was in the top 50 but not the top 5).
3. **The evidence was retrieved, but the model ignored or misread it** (a generation problem).
4. **The evidence does not exist in the knowledge base at all** (a content problem).

If you only look at final answers, all four look the same. The point of a proper evaluation is to tell them apart, because the fixes are completely different: a better retriever, a reranker, a better prompt or model, or someone writing the missing documentation.

```mermaid title="Four ways a RAG answer goes wrong, and what fixes each"
flowchart TD
  Q[User question] --> E{In the knowledge base?}
  E -->|No| C[Content gap: write the document]
  E -->|Yes| R{In the top k?}
  R -->|No| F1[Retrieval fix: hybrid search, chunking, context]
  R -->|Yes| O{Ranked high enough?}
  O -->|No| F2[Ranking fix: reranker, candidate set size]
  O -->|Yes| G{Used correctly?}
  G -->|No| F3[Generation fix: prompt, model, citations]
  G -->|Yes| OK[Good answer]
```

## Step 1: build the golden dataset

A golden dataset is a set of real questions, each labelled with what a correct answer must contain and which document or passage supports it. A few rules that matter more than the tooling:

- **Source the questions from outside the dev team.** On my projects the **testing team generated the golden dataset**. That is deliberate: testers and domain staff ask questions the way users do, including the awkward, ambiguous and out-of-scope ones. Developers unconsciously write questions their own pipeline can answer.
- **Cover the question types you care about**, not just lookups: simple facts, multi-part questions, questions that need two documents, questions that should be refused, and questions whose answer is genuinely not in the knowledge base.
- **Label the evidence, not just the answer.** Without the supporting passage you cannot compute retrieval metrics.
- **Start small and grow it.** 50 to 100 questions already catches most regressions. Add every production failure you find to the set so it never regresses again.
- **Freeze a version** and record it alongside each experiment, so you are always comparing like with like.

A simple record format is enough:

```json
{
  "id": "q-0142",
  "question": "Is dental cleaning covered under the basic plan?",
  "type": "single-fact",
  "reference_answer": "No. Routine dental cleaning is only covered under the premium plan.",
  "evidence": [{ "doc": "policy-2025.pdf", "section": "4.2 Dental" }],
  "should_refuse": false
}
```

## Step 2: measure retrieval on its own

Before any generation, check whether retrieval found the evidence. For each golden question, compare the retrieved chunks against the labelled evidence:

- **Recall@k:** is the right chunk in the top k?
- **MRR:** how high is the first right chunk?
- **nDCG@k:** a graded version, useful when several chunks are partly relevant.

```python
def evaluate_retrieval(golden, retrieve, k=5):
    hits, rr = 0, 0.0
    for q in golden:
        retrieved = [c.doc_id for c in retrieve(q["question"], k=k)]
        relevant = {e["doc"] for e in q["evidence"]}
        rank = next((i for i, d in enumerate(retrieved, 1) if d in relevant), None)
        hits += rank is not None
        rr += 1.0 / rank if rank else 0.0
    n = len(golden)
    return {"recall@k": hits / n, "mrr": rr / n}
```

Run this after every retrieval change: hybrid search, a reranker, new chunking. This is the number that moves first, and it is cheap, deterministic and needs no LLM.

## Step 3: LLM-as-judge for answer quality

For generation, humans do not scale, string matching misses paraphrases, and so most teams use a strong LLM to grade answers. This is what I use to compute answer accuracy against the golden set.

A usable judge has four parts:

1. **A rubric with narrow questions**, not "is this good?". For example: *Is the answer consistent with the reference? Is every claim supported by the retrieved passages? Does it answer what was asked? Did it correctly refuse when it should have?*
2. **Structured output** so you can aggregate scores.
3. **The reference answer and the retrieved context** in the prompt, so the judge compares rather than guesses.
4. **A different model, or at least a different prompt, from the one being judged**, to reduce self-preference.

```python
JUDGE_PROMPT = """You are grading an answer from a retrieval-based assistant.

Question: {question}
Reference answer: {reference}
Retrieved passages:
{context}
Assistant's answer: {answer}

Return JSON with:
- "correct": true/false  (agrees with the reference answer)
- "grounded": true/false (every claim is supported by the retrieved passages)
- "complete": true/false (covers what the question asked)
- "refused_correctly": true/false/null (null if the question is answerable)
- "reason": one sentence
"""
```

### Known weaknesses of LLM judges (and what to do)

- **They favour long, confident answers.** Penalise padding in the rubric.
- **They favour their own style.** Judge with a different model family when you can.
- **They drift.** A model update can shift every score. Pin the judge version and re-run a fixed set when you change it.
- **They can be wrong.** **Calibrate:** have a human label 50 to 100 answers, compare with the judge, and measure agreement. If they disagree a lot, fix the rubric before trusting the numbers.

Frameworks such as RAGAS package common metrics (faithfulness, answer relevance, context precision and recall), and they are a reasonable starting point, but the same rule applies: calibrate against humans on your own data.

## Step 4: score retrieval and generation separately

Put the two together in one report per question type, so a regression points at a layer:

| Symptom | Retrieval metrics | Judge scores | Likely cause |
| --- | --- | --- | --- |
| Wrong answer | Low recall@k | Low correct | Retrieval problem |
| Wrong answer | High recall@k, low MRR | Low correct | Ranking problem: add or tune a reranker |
| Wrong answer | High recall@k, high MRR | Low grounded | Generation problem: prompt or model |
| Confident answer, no evidence exists | Low recall everywhere | Low refused_correctly | Missing guardrail: add a relevance threshold |

## Step 5: post-session analytics, the loop that finds what you didn't test

A golden set is a snapshot of the questions you knew to ask. Real users ask others. The loop that has been most valuable in my deployments is analysis of real, finished conversations:

1. **After a session ends, an LLM judges the conversation.** Which questions did the assistant answer? Which left the user unsatisfied (a re-ask, a rephrase, a complaint, a handoff to a human)?
2. **For the unsatisfying ones, an agent judges the retrieval.** Looking at the passages that were retrieved, were they relevant to the question?
3. **If they were not relevant, flag it as a knowledge-base gap.** The assistant did not fail: the documentation it would need is missing or hard to find.
4. **Route the gaps to whoever owns the content**, and add the fixed questions to the golden set.

```mermaid title="Post-session analytics: from finished conversations to a better knowledge base"
flowchart LR
  S[Finished sessions] --> J[LLM judge: answered or unsatisfied?]
  J -->|answered| A[Archive and sample]
  J -->|unsatisfied| RJ[Agent judges: was the retrieval relevant?]
  RJ -->|relevant but answer weak| GP[Generation or prompt fix]
  RJ -->|not relevant| KB[Flag: knowledge-base gap]
  KB --> C[Content owners add or fix documents]
  GP --> G[Add case to golden set]
  C --> G
  G --> N[Next evaluation run]
```

This separates *"the model is bad"* from *"we don't have the information"*, which is a distinction a dashboard of accuracy numbers never shows. It also gives content owners a prioritised list of what is missing, ranked by how many real users hit each gap. Over time it also tells you which kinds of questions your users actually bring, which is how the golden set stays representative.

## Putting it into a regular process

- **Every pull request that touches retrieval or prompts** runs the retrieval metrics (fast, no LLM) and, ideally, the judge on a sample.
- **Before each release**, run the full golden set with the judge and compare against the last release by question type, not just overall.
- **Weekly or continuously in production**, run the post-session analytics and review the new knowledge-base gaps.
- **Track cost and latency alongside quality**: p50 and p95 latency, tokens per answer, and judge cost. A quality gain that doubles latency is a trade, and should be a visible one.

## What I'd watch out for

- **Teaching to the test.** If the team tunes against the golden set long enough, the set stops predicting production. Refresh it from real failures.
- **Judging with a weak model.** A cheap judge saves money and costs you trust in every number.
- **Averaging everything.** An overall 90% can hide a category at 40%. Always slice by question type.
- **Ignoring refusals.** An assistant that never says "I don't know" will score well on answerable questions and be dangerous on the rest.

## My experience in one paragraph

> [!EXPERIENCE]
> On the pet-insurance assistant, the testing team generated the golden dataset and I used an LLM as a judge to compute accuracy against it. That is how we saw the **30% retrieval accuracy gain** from adding Cohere Rerank 3.5 and guardrails, and how we knew the change was real and not an impression. After launch, the post-session analytics loop above kept surfacing knowledge-base gaps, which gave us a concrete list of what to document. See the [case study](/project/potiki-pet) and the [architecture overview](/blogs/rag-architectures-explained).

## Frequently asked questions

### How big should a RAG golden dataset be?

Start with 50 to 100 realistic questions across the types you care about, and grow it with every production failure. Coverage of question types matters more than raw size.

### Can I trust LLM-as-judge?

Trust it after calibrating it: have humans label a sample, measure agreement, fix the rubric, and pin the judge model version. Treat it as a scalable approximation, not ground truth.

### What is the difference between recall@k and faithfulness?

Recall@k measures whether retrieval found the right evidence. Faithfulness measures whether the generated answer is supported by the retrieved text. One tells you about retrieval, the other about generation.

### How do I find questions that are missing from my golden set?

Analyse real sessions. Judge which conversations ended unsatisfactorily, check whether retrieval was relevant, and add those cases to the set.

## Further reading

- [RAGAS: Automated Evaluation of Retrieval Augmented Generation](https://arxiv.org/abs/2309.15217)
- [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685)
- [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval) (Anthropic)
