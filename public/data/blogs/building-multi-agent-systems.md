# Building Multi-Agent Systems That Actually Work

Most tutorials show you the happy path. Two agents, a shared message bus, everything works. But production multi-agent systems are a different beast entirely.

## Why Multi-Agent Systems Fail

After shipping three production multi-agent pipelines, I've found the same failure modes surface every time:

- **Deadlocks**: Agent A waits for Agent B who is waiting for Agent C who is waiting for Agent A
- **Context collapse**: Each agent gets a truncated view of the world and makes locally-optimal but globally-wrong decisions
- **Runaway loops**: Without proper termination conditions, agents happily loop forever consuming tokens
- **Silent failures**: An agent "succeeds" but returns garbage that downstream agents don't catch

> The hardest bugs in multi-agent systems aren't crashes — they're silent degradations that only show up in your evals weeks later.

## The Architecture That Fixed Things

The pattern that works is **hierarchical orchestration with explicit state machines**. Instead of peer-to-peer messaging, you define:

```python
class AgentState(Enum):
    IDLE = "idle"
    RUNNING = "running"
    WAITING = "waiting"
    DONE = "done"
    FAILED = "failed"
```

Every agent transition is logged. The orchestrator never lets an agent sit in `WAITING` for more than a configurable timeout. If a subtask graph can't resolve in N steps, it fails fast.

## Handling Context Limits

Each agent only sees what it needs. Instead of passing the full conversation history, you build **semantic summaries** at each handoff point using a cheap fast model:

```python
def summarize_for_handoff(full_context: str, target_role: str) -> str:
    prompt = f"""
    Summarize this context for a {target_role} agent.
    Include only information relevant to their task.
    Context: {full_context}
    """
    return fast_model.complete(prompt)
```

This reduces token usage by 60-80% and dramatically improves focus.

## Termination Conditions Are Non-Negotiable

Every agent loop needs three things: a maximum iteration count, a success condition check, and a failure escape hatch. I use a decorator for this:

```python
@bounded_execution(max_steps=15, success_fn=has_valid_output)
async def run_agent(state: AgentState) -> AgentOutput:
    ...
```

## What I'd Do Differently

If I were starting over, I'd use **typed interfaces between agents from day one**. The speed gain from loose JSON is not worth the debugging cost when an agent returns a slightly different schema and everything downstream silently breaks.

The other thing: **build your evals before your agents**. You can't improve what you can't measure, and multi-agent eval is genuinely hard. Start there.
