# LangGraph vs CrewAI vs AutoGen vs the OpenAI Agents SDK: How to Choose for Production

Every month someone publishes "the best AI agent framework", and every month the answer is different. The reason is that these frameworks are not competing on the same axis. Some optimise for *getting a demo running by lunch*, others for *still working after the third crash*. If you are choosing one for something people will depend on, the decision is less about features and more about four questions: how explicit is the state, how do you recover from failure, how locked-in are you, and how much of the "production" work will you have to build yourself?

This guide compares the four frameworks most teams shortlist (LangGraph, CrewAI, AutoGen and the OpenAI Agents SDK), what the community consensus says as of 2026, a short code sample for each, and a decision framework. It also draws on my experience building a graph-based workflow engine with state-machine and multi-agent orchestration, and on shipping five agents in LangGraph.

> [!SUMMARY]
> - **LangGraph**: explicit graph and typed state; the most-recommended for production; steeper to learn.
> - **CrewAI**: role-based teams; fastest path to a first working version; more engineering needed to harden.
> - **AutoGen**: status is uncertain across sources (maintenance mode vs rebuilt as Microsoft Agent Framework). Check the repository before choosing it.
> - **OpenAI Agents SDK**: lightweight and quick, but tied to one vendor, with manual recovery.
> - Decide on **state, recovery, lock-in and observability**, not on feature lists.

## A quick map

| | LangGraph | CrewAI | AutoGen | OpenAI Agents SDK |
| --- | --- | --- | --- | --- |
| Core abstraction | Graph of nodes with explicit, typed state | Crew of role-playing agents with tasks | Conversations between agents | Agents with tools, handoffs and guardrails |
| Control flow | You define it (edges, conditions) | Mostly the framework (sequential or hierarchical) | Emerges from agent conversation | Handoffs between agents |
| State | Explicit, checkpointable | Implicit in the crew run | Message history | Run context and sessions |
| Time to first demo | Slower | Fastest | Medium | Fast |
| Production hardening | Strong building blocks | You add much of it | Check current status | Lightweight; you add recovery |
| Model neutrality | Any model | Any model | Any model | Strongest on OpenAI models |
| Best for | Complex, long-running, auditable workflows | Prototypes and role-shaped tasks | Research-style multi-agent conversation | Simple agents on OpenAI |

## What community comparisons agree on

I read a broad sample of 2026 comparison articles. They disagree on details, and many are written by people selling something, but a pattern is consistent:

- **LangGraph is the production workhorse.** It models an agent as a graph with explicit state that is typed and passed at every transition, which is what makes it debuggable and resumable. The commonly cited cost is ramp-up time: one source says teams ship with CrewAI in about two weeks and with LangGraph in about two months. That figure is anecdotal, but the direction is widely repeated.
- **CrewAI wins the prototype race** with a role-based model (a researcher, a writer, a reviewer) that maps neatly onto how people think about a task. Several sources note it needs the most additional engineering before a crew is production-ready at scale.
- **AutoGen's status is unclear.** One source says Microsoft moved it into maintenance mode; another says it was rebuilt from scratch; sources also describe a successor, the Microsoft Agent Framework. **Check the repository's current state before building on it.**
- **The OpenAI Agents SDK is lightweight and fast to start**, but ties you to one provider's models, and one source notes that if an agent dies mid-handoff, recovery is manual.

I could not find anything in these sources that went deep on durable execution in any framework, so verify checkpointing and resume behaviour in each project's own documentation.

## Four questions that actually decide it

### 1. How explicit is the state?

State is the heart of an agent system. Where does "what has happened so far" live, and can you inspect it? Explicit typed state is boring and powerful: any run can be replayed, any node can be tested alone, and a bug report can include the exact state that caused it. Implicit state (conversation history, framework internals) is quicker to start with and harder to debug.

### 2. What happens when it crashes halfway?

A real agent runs for seconds to hours, calls flaky APIs and waits for humans. You need **checkpointing** (save state between steps), **resume** (continue after a failure) and **human-in-the-loop** (pause for approval). Ask each framework how it does this, test it by killing the process mid-run, and don't take the marketing page's word for it.

### 3. How locked-in are you?

Single-vendor SDKs are convenient until pricing, a model deprecation or a compliance requirement forces a switch. Frameworks that treat the model as a pluggable component keep that option open. This matters most for regulated or sovereign deployments, where you may have to run open-weight models on your own hardware. See [air-gapped RAG and agents](/blogs/air-gapped-rag-and-agents).

### 4. How much of "production" do you have to build?

Retries, timeouts, tracing, evaluation hooks, concurrency, cost tracking, deployment: every framework gives you some and expects you to build the rest. Count it honestly. A framework that saves two weeks at the start and costs two months of hardening is not faster.

## The same task in four frameworks

A tiny agent that answers a question using one tool. APIs move quickly, so treat these as shape, not copy-paste.

### LangGraph

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver

class State(TypedDict):
    question: str
    facts: list[str]
    answer: str

def research(state: State) -> dict:
    return {"facts": search_tool(state["question"])}

def respond(state: State) -> dict:
    return {"answer": llm(f"Answer using only: {state['facts']}\nQ: {state['question']}")}

graph = StateGraph(State)
graph.add_node("research", research)
graph.add_node("respond", respond)
graph.add_edge(START, "research")
graph.add_edge("research", "respond")
graph.add_edge("respond", END)

app = graph.compile(checkpointer=MemorySaver())   # swap for a database-backed checkpointer
app.invoke({"question": "What is the claim limit?"}, config={"configurable": {"thread_id": "t1"}})
```

You write more code, and every piece (state shape, nodes, edges, persistence) is visible and testable.

### CrewAI

```python
from crewai import Agent, Task, Crew

researcher = Agent(role="Researcher", goal="Find the facts", backstory="Careful analyst.", tools=[search_tool])
task = Task(description="Answer: What is the claim limit?", expected_output="A short answer", agent=researcher)

crew = Crew(agents=[researcher], tasks=[task])
result = crew.kickoff()
```

Shortest to write; the control flow and state are mostly the framework's business.

### OpenAI Agents SDK

```python
from agents import Agent, Runner, function_tool

@function_tool
def search(query: str) -> str:
    return search_tool(query)

agent = Agent(name="Support", instructions="Answer using the search tool.", tools=[search])
result = Runner.run_sync(agent, "What is the claim limit?")
print(result.final_output)
```

Very quick; excellent on OpenAI models, and you inherit the vendor's trade-offs.

### AutoGen

Check the current repository and docs before writing any code: given the conflicting reports on its status, the right starting point depends on which line of the project is actively maintained today.

## Decision guide

| If you need... | Lean towards |
| --- | --- |
| Long-running, auditable, resumable workflows | LangGraph |
| A working multi-role prototype this week | CrewAI |
| A simple tool-using agent on OpenAI models | OpenAI Agents SDK |
| To run on your own models, possibly offline | LangGraph or a model-neutral approach |
| Human approvals and replays in the loop | LangGraph (explicit state and interrupts) |
| Research into multi-agent conversation patterns | Check AutoGen's current status first |

A reasonable path for many teams is to **prototype quickly, then harden in a framework with explicit state**, and to keep your tools and prompts framework-independent so migrating is possible. Expose tools over a standard protocol such as MCP, and your investment moves with you.

## What building a workflow engine taught me about this choice

> [!EXPERIENCE]
> I have used LangGraph as the orchestration layer in all five of the production agents I shipped at my previous company, and in my current role I built the **backend workflow execution engine** for an air-gapped no-code agent builder: graph-based workflows with **state-machine** and **multi-agent orchestration** patterns, running entirely inside a government network. Designing an engine that executes workflows for other people's agents made the case for **explicit state** more concrete than any comparison article: when a workflow fails at step seven of twelve, the only useful question is "what was the state?", and an engine that cannot answer it is not an engine you can operate.

That is also why I'd treat these frameworks as layers, not religions: the same ideas (typed state, explicit transitions, bounded loops, human handoff) show up whether you use a library or build your own.

## Mistakes I'd avoid

- **Choosing by GitHub stars or tutorial count.** Neither measures how it behaves at 3 a.m.
- **Letting the framework hide the control flow** for something that must be audited.
- **Letting prompts and tools become framework-shaped.** Keep them portable.
- **Skipping the crash test.** Kill the process mid-run and see what happens.
- **Building a multi-agent system when one agent with good tools would do.** More agents mean more failure modes.

## Frequently asked questions

### Which AI agent framework is best for production in 2026?

Most comparisons recommend LangGraph for production because of its explicit state and graph control flow, with CrewAI favoured for fast prototypes and the OpenAI Agents SDK for simple agents on OpenAI models. The right choice depends on your requirements for state, recovery and vendor lock-in.

### Is AutoGen still maintained?

Reports conflict: some say Microsoft put AutoGen into maintenance mode, others say it was rebuilt, and a successor called Microsoft Agent Framework is mentioned. Check the project's repository for its current status before adopting it.

### Is LangGraph harder than CrewAI?

It has a steeper learning curve because you define the graph and state yourself. That upfront cost buys debuggability and control, which tends to matter more once the system is in production.

### Can I switch frameworks later?

Yes, if you keep tools, prompts and data models independent of the framework. Exposing tools through MCP and keeping state in plain typed structures makes migration much cheaper.

## Further reading

- [LangGraph documentation](https://langchain-ai.github.io/langgraph/)
- [CrewAI documentation](https://docs.crewai.com/)
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)
- [AI Agent Frameworks: LangGraph vs CrewAI vs AutoGen vs Smolagents vs OpenAI Agents SDK](https://buttondown.com/ultradune/archive/eval-004-ai-agent-frameworks-langgraph-vs-crewai)
