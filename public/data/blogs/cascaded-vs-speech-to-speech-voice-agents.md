# Cascaded vs Speech-to-Speech Voice Agents: Latency, Control and What Works in Production

If you are building a voice agent in 2026, the first architecture decision is also the one that is hardest to undo: do you chain **speech-to-text, an LLM and text-to-speech** (a *cascade*), or do you use a **speech-to-speech** model that listens and speaks natively? The vendor blogs all have a favourite. The honest answer is that each wins in different conditions, and the deciding factors are less about raw latency than about control, accuracy under noise, and compliance.

This post compares the two on the things that decide real deployments, with the evidence I found and what I learned shipping a clinic voice agent on a speech-to-speech model and building the provider layer of a call-center voice platform that supports both styles.

> [!SUMMARY]
> - **Cascades** give you control and a text boundary (for logging, redaction and guardrails). Latency is the *sum* of the stages, and the LLM is usually the biggest.
> - **Speech-to-speech** gives natural, fast conversation and keeps tone, but is a black box and was less proven for complex tasks in noisy conditions in the benchmarks I found.
> - The best production design is often **hybrid**: pick per use case, and keep both swappable behind your own interface.
> - Measure end-to-end latency from the moment the user stops speaking, in your real telephony conditions.

## The two architectures

```mermaid title="Cascade versus speech-to-speech"
flowchart LR
  subgraph Cascade
    direction LR
    U1[Caller audio] --> VAD1[End-of-speech detection]
    VAD1 --> STT[Speech to text]
    STT --> LLM[LLM and tools]
    LLM --> TTS[Text to speech]
    TTS --> O1[Agent audio]
  end
  subgraph S2S[Speech-to-speech]
    direction LR
    U2[Caller audio] --> M[Native audio model with tools]
    M --> O2[Agent audio]
  end
```

**Cascade.** Audio is transcribed, the text goes to an LLM (which can call tools), and the reply text is synthesised to speech. Every stage is a component you can choose, swap, log and test independently.

**Speech-to-speech (S2S).** One model takes audio in and produces audio out, often streaming, with tool calling. Examples include OpenAI's Realtime models and Google's Gemini Live family. Fewer hops, and the model can hear *how* something was said.

## Latency: it is a sum, and the LLM is usually the big term

In a cascade, the time from "user stops talking" to "first audio" is the sum of end-of-speech detection, final transcription, LLM time to first token, TTS time to first audio, and network and telephony. Most sources I found agree the **LLM stage is typically the bottleneck**, and one argues that modern streaming TTS (first audio around 100 ms at the median in one vendor's figures) has largely stopped being the slow part.

One practical consequence: a well-engineered cascade can be faster than people assume, and an S2S model is not automatically faster than a tuned cascade. One S2S-focused source puts S2S response around 200 to 300 ms from speech to response. Those numbers come from different vendors under different conditions, so don't treat them as a leaderboard. Try the budget yourself with your own numbers:

```widget voice-latency
Interactive: set the latency of each stage in a cascade or a speech-to-speech model and compare the total against your target response time.
```

> [!EXPERIENCE]
> My clinic appointment-booking voice agent runs on **MCP tools plus Gemini Flash Live**, a live streaming-audio model, and achieved **sub-1-second response times** with zero missed-appointment calls. For that use case the natural, fast turn-taking was the product, and the S2S route delivered it.

## Control: where cascades win

A cascade puts **text in the middle**, and text is easy to work with:

- **Redaction and compliance.** If you must remove personal or health information before it reaches a model, you need a text boundary to do it. One voice-infrastructure vendor makes exactly this point for healthcare agents that must redact PHI before the LLM sees it. An S2S model that ingests raw audio gives you no such hook.
- **Logging and audit.** Transcripts of both sides are a natural by-product, which matters for QA, disputes and analytics.
- **Mix and match.** Pick the best STT for your accents and domain vocabulary, any LLM you like, and a brand voice for TTS. If one provider degrades, swap it.
- **Guardrails.** You can inspect the text the LLM is about to speak before it is spoken.
- **Cost control.** You can use a small, cheap model for easy turns.

## Naturalness: where speech-to-speech wins

- **Prosody survives.** An S2S model can hear hesitation, frustration or emphasis, and respond in kind. A cascade flattens all of that into text first.
- **Turn-taking feels human.** Overlaps, backchannels ("mm-hm") and interruptions are handled natively rather than stitched together from voice-activity detection heuristics.
- **Fewer moving parts** for the simple case, so fewer places for latency to leak.

## The evidence on robustness is thin, and cautious

The strongest argument for cascades in the sources I found is not latency but **reliability in the real world**. One March 2026 benchmark, reported in a vendor article, found speech-to-speech agents from three major providers completing only **26% to 38% of tasks** once background noise and varied accents were added. That is a single vendor-reported study, so weigh it accordingly, but it points at a real risk: lab demos are quiet, and phone calls are not.

Several sources call the cascade the production default for most workloads, with end-to-end speech models promising but less proven at scale. Treat "S2S is the future" and "S2S isn't ready" as equally overconfident, and test with your own audio.

## Telephony makes everything harder

Most voice agents answer actual phone calls, and phone audio is its own problem:

- **Narrowband audio.** Traditional telephony delivers low-bandwidth audio, which STT models handle less well than the studio-quality audio they were benchmarked on.
- **Carrier and network latency** adds to every turn, and varies by route.
- **Barge-in.** Callers interrupt. Your agent must stop speaking quickly and not double-talk.
- **End-of-speech detection.** Too eager and it cuts people off; too patient and every turn feels slow. This is a tuning knob in both architectures.

The clinic agent I built connects to phone calls through the Exotel telephony API, so all of the above applied to it directly.

## A decision guide

| Your situation | Lean towards |
| --- | --- |
| Regulated data (health, finance) that must be redacted or audited | Cascade, for the text boundary |
| Natural, fast, emotionally aware conversation is the product | Speech-to-speech |
| Noisy environments, strong accents, or domain-specific vocabulary | Cascade first, and test S2S on your own audio |
| Need to swap providers per customer | Cascade, or an abstraction that supports both |
| Simple, short, transactional calls | Either; start with whichever you can ship fastest |
| You need transcripts, analytics and QA at scale | Cascade, or S2S plus a transcription tap |

## Design for both: keep the provider swappable

The most useful architectural move is not choosing a side, it is **not hard-wiring one**. On a call-center voice-agent platform I built the connector layer and the **bring-your-own-key (BYOK)** integration for STT, TTS, LLMs and **real-time speech-to-speech models**, so a deployment can run a cascade or an S2S model and each customer can use its own providers and credentials. Treating each component as a swappable provider behind your own interface means a new model release is a configuration change, not a rewrite.

> [!EXPERIENCE]
> On that platform each customer brings its own STT, TTS, LLM and speech-to-speech providers and keys (BYOK), so the platform stays neutral instead of being tied to one vendor.

## Practical checklist

- Measure **end-to-end latency from when the caller stops speaking**, over real telephony, at the 95th percentile and not just the median.
- Test with **noisy, accented, real phone audio**, not clean recordings.
- Decide **where text must exist** (redaction, logging, guardrails) before choosing an architecture.
- Implement **barge-in** and tune **end-of-speech detection** deliberately.
- Give the agent **tools over a standard protocol such as MCP** so the same tools work in either architecture.
- Keep providers **swappable** and keys **per tenant**.
- Have a **human handoff** path.

## Frequently asked questions

### Is speech-to-speech faster than a cascade?

Not automatically. Cascade latency is the sum of its stages and a well-tuned streaming cascade can be fast, while S2S removes hops but is not guaranteed to be faster in your conditions. Measure both on your own stack.

### Which is better for healthcare or other regulated voice agents?

Cascades are often preferred because the text boundary lets you redact sensitive data before it reaches an LLM and gives you transcripts for audit. A hybrid with a transcription tap on an S2S model is another route.

### Can I use MCP with voice agents?

Yes. Tool calling over MCP works with both architectures, which makes tools portable between a cascade and an S2S model. My clinic agent uses MCP tools with Gemini Flash Live.

### What causes most voice agent latency?

Usually the LLM's time to first token, plus end-of-speech detection and network and telephony delay. TTS has become a smaller share with streaming models.

## Sources and further reading

- [Speech-to-speech vs cascade voice agent architecture](https://deepgram.com/learn/speech-to-speech-vs-cascade-voice-agent-architecture) (Deepgram, vendor)
- [Cascaded vs speech-to-speech architecture](https://inworld.ai/resources/cascaded-vs-speech-to-speech-voice-architecture) (Inworld, vendor)
- [Speech-to-speech vs cascaded voice agents](https://justcall.io/blog/speech-to-speech-vs-cascaded-voice-agents.html) (JustCall, reporting a March 2026 benchmark)
- [Real-time S2S vs cascading STT/TTS voice agent architecture](https://dev.to/softcery/real-time-s2s-vs-cascading-stttts-voice-agent-architecture-2h7j) (Softcery)
