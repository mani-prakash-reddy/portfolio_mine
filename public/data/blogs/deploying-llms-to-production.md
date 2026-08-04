# The Hidden Costs of Deploying LLMs to Production

The GPT-4 bill is the line item everyone sees. But it's rarely the biggest problem. Here's what actually bites you.

## Cold Start Latency

If you're running open-source models on your own infra, you already know this pain. A 70B model takes 30-90 seconds to load. Solutions:

- **Always-warm instances**: expensive but simple
- **Predictive scaling**: spin up instances before demand peaks using historical traffic data
- **Model sharding**: distribute across GPUs so partial loads can start serving

For API-based providers, the "cold start" problem manifests differently — as inconsistent P99 latency. Always measure your tail latency, not just median.

## Prompt Versioning

Your prompts are code. Treat them that way.

```python
# Bad: prompts embedded in application code
response = llm.complete("Summarize this: " + document)

# Good: versioned prompt registry
response = llm.complete(
    prompt_registry.get("document_summarizer", version="v2.1"),
    variables={"document": document}
)
```

Without versioning, a prompt edit in one place silently breaks behavior elsewhere. A prompt registry also lets you A/B test prompt versions against each other in production.

## Streaming is a Product Requirement

Users don't wait 8 seconds for a complete response anymore. Streaming is expected. But streaming adds engineering complexity:

- You need to handle partial JSON (if your output is structured)
- Your error handling changes — errors can arrive mid-stream
- Caching becomes harder

> Build streaming support from day one. Retrofitting it into a synchronous pipeline is painful.

## Canary Deployments for Prompts

Before rolling out a new prompt version to 100% of traffic, canary it. Route 5% of requests to the new prompt, compare outputs against a reference set, and only promote if quality holds.

```python
def get_prompt_variant(user_id: str) -> str:
    if hash(user_id) % 100 < 5:  # 5% canary
        return prompt_registry.get("summarizer", version="v2.2")
    return prompt_registry.get("summarizer", version="v2.1")
```

## The Monitoring Blind Spot

LLM quality degradation is silent. The model doesn't crash — it just starts returning slightly worse answers. You need LLM-specific monitoring:

- **Output distribution shift detection**: are responses getting longer/shorter suddenly?
- **Semantic similarity to golden set**: does the output drift from expected style/content?
- **User feedback signals**: thumbs up/down, correction rates, abandonment

Standard application monitoring won't catch any of this.
