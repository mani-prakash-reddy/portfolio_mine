# Shipping Five Production AI Agents as the Only AI Engineer: What the Work Looked Like

For about two years I was the only AI engineer on a team that shipped **five production agentic systems** across healthcare, fintech, insurance and supply chain. There was no ML platform team, no dedicated MLOps, no evaluation group. One person owned design, development and deployment.

This is not a victory lap. It is a description of what that shape of work looks like, the choices that kept it manageable, and the habits I would carry into any small-team AI project. Everything here is about work I did; where I am giving advice rather than reporting, I say so.

> [!SUMMARY]
> - Five systems, one engineer: **reuse a boring, standard stack** across all of them.
> - **Get evaluation from the people who know the domain** (testers built our golden dataset) and let an LLM judge scale it.
> - Treat **post-session analytics** as a product feature: it tells you whether you have a model problem or a knowledge problem.
> - **Don't over-build.** Fancier retrieval costs real compute; buy it only for questions that need it.

## The five systems

| System | Domain | What it does | Notable outcome |
| --- | --- | --- | --- |
| Health AI | Healthcare | Voice agent (MCP + Gemini Flash Live) that books clinic appointments | Fully replaced manual booking; sub-1s response; zero missed-appointment calls |
| CommandNet AI | Supply chain | Multi-agent platform for real-time Q&A and what-if simulation | Teams could prevent losses before delays occurred |
| Cognitiv.ai | Fintech (crypto trading) | Multi-agent workflows for exchange connectivity, portfolio risk signals and natural-language strategy execution | Natural-language strategy deployment across exchanges |
| Pet-insurance assistant | Insurance | Policy and claims assistant with RAG, reranking and guardrails | 30% retrieval accuracy gain, fewer support escalations |
| Internal sales assistant | Sales | Intent classification and automated lead qualification | Fewer unqualified discovery calls |

Details on each are in the [project case studies](/projects).

## One stack, reused

When you are the only engineer, every new technology is a new thing *you* must learn, secure, deploy and be paged for. The most important decision was to **stay on the same small set of tools**. Counting from the five projects' stacks:

```chart
{
  "title": "How many of the five systems used each technology",
  "subtitle": "Counted from the stack of each project",
  "max": 5,
  "data": [
    { "label": "LangGraph", "value": 5, "display": "5 of 5" },
    { "label": "FastAPI", "value": 4, "display": "4 of 5" },
    { "label": "Docker", "value": 4, "display": "4 of 5" },
    { "label": "RAG", "value": 4, "display": "4 of 5" },
    { "label": "PostgreSQL / pgvector", "value": 4, "display": "4 of 5" },
    { "label": "OpenAI API", "value": 3, "display": "3 of 5" },
    { "label": "MCP", "value": 1, "display": "1 of 5" }
  ],
  "source": "My own project stacks"
}
```

LangGraph for orchestration in every project, FastAPI services in containers, and PostgreSQL with pgvector wherever vectors were needed (ChromaDB in the one project where it fit). That consistency meant a lesson learned on one system, such as how to structure graph state or how to handle tool errors, transferred directly to the next. It is also why I like standard protocols: tools exposed over MCP work with whatever model sits behind them.

## Habits that kept it manageable

### 1. Get the golden dataset from the domain people

I am the person least qualified to write test questions for a clinic or an insurance policy: I know how my pipeline works, so I write questions it can answer. On these projects the **testing team generated the golden dataset**, and I used an **LLM as a judge** to score answers against it. That combination, human-authored questions plus automated judging, is how a one-person team gets evaluation coverage it could never afford manually. The full method is in [how to evaluate a RAG system](/blogs/rag-evaluation-golden-set-llm-judge).

### 2. Judge real conversations, not just test cases

After sessions end, an LLM judges which questions the assistant answered and which left users unsatisfied. For the unsatisfying ones, an agent checks whether the retrieved passages were relevant. If they were not, it is flagged as a **gap in the knowledge base**, not a model failure. That separation is what a solo engineer needs: it stops you chasing model fixes for problems that are really missing documentation, and it hands that work to the people who own the content.

### 3. Spend complexity only where it pays

I compared graph-based retrieval (LightRAG and OpenRAG-style systems) against the plain retrieve-and-rerank architecture we had built. The graph systems were **more accurate and noticeably more expensive in compute**. With a small team and a real hosting bill, "more accurate" is not a free upgrade: it is a trade-off to make deliberately. A tuned retrieval-plus-reranker pipeline, with a reranker and guardrails, gave the 30% retrieval accuracy gain on the insurance assistant without a graph anywhere. See [LightRAG vs GraphRAG vs HippoRAG](/blogs/lightrag-vs-graphrag-vs-hipporag) for the comparison.

### 4. Own the whole path to production

Being the only engineer meant that design, build and deployment were the same job, which has one big advantage: nothing gets lost in a hand-off. The decisions you make while designing (what to log, how to fail, how to roll back) are the ones you live with while operating, so you make them with the on-call version of yourself in mind.

## What I would tell someone in the same seat

This is advice, not a report:

- **Standardise early.** Pick your orchestration, API framework, database and deployment pattern once and resist the temptation to try the new thing on every project.
- **Write the evaluation plan before the first prototype.** Ask the domain experts for questions on day one.
- **Instrument for learning.** Log enough to answer "what did users ask that we couldn't answer, and why?"
- **Be suspicious of impressive demos.** Retrieval or agent tricks that look great on five examples may only be worth their cost on a subset of real traffic.
- **Design the unhappy path.** Give retrieval a relevance threshold so it can say "I don't know", give every voice or chat agent a route to a human, and cap any loop. An agent that fails gracefully beats one that is occasionally brilliant and occasionally confidently wrong.
- **Document as you go.** You are your own bus factor, and so is your successor's first week.

## What changed when I moved to platform work

My current role is different in kind: part of a core team building agentic **platforms** for government entities, where I built the backend workflow execution engine for an air-gapped no-code agent builder, and the connector and MCP management layers for a voice-agent platform. Building a platform that *others* build agents on made me value the habits above even more: explicit state, swappable providers, and evaluation that does not depend on the internet. See [air-gapped RAG and agents](/blogs/air-gapped-rag-and-agents) for that side of the story.

## Frequently asked questions

### How do you evaluate AI agents as a solo engineer?

Get realistic questions from domain experts or testers, use an LLM as a judge to score answers against them, and add post-session analytics on real conversations to catch what the golden set missed.

### Which framework should a small team standardise on?

Choose one orchestration framework and stick with it across projects. I used LangGraph throughout because explicit graph state made multi-step agents easier to debug. See [LangGraph vs CrewAI vs AutoGen vs the OpenAI Agents SDK](/blogs/langgraph-vs-crewai-vs-autogen-openai-agents-sdk).

### Is graph RAG worth the compute for a small team?

It can be, if your users ask multi-hop or corpus-wide questions and the budget allows. In my comparison it was more accurate than a plain retrieve-and-rerank pipeline and noticeably more expensive, so decide based on your question types and your compute bill.
