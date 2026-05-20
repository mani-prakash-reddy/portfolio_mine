# Prompt Engineering Patterns That Actually Generalize

Chain-of-thought, few-shot, self-consistency — you know these. Here are the patterns I use daily that don't get nearly enough attention.

## The Role Anchoring Pattern

Instead of just giving the model a task, give it a complete identity. The more specific the persona, the more consistent the output.

```
Bad:  "Summarize this code review."

Good: "You are a senior engineer at a company that values clarity
       above cleverness. You give direct, constructive code review
       feedback. You never pad feedback with pleasantries.
       Summarize this code review..."
```

The identity shapes not just tone but reasoning style. A "senior engineer who values clarity" reasons differently than a "helpful assistant."

## The Constraint Injection Pattern

Models drift toward verbosity without constraints. Explicit constraints improve precision dramatically.

```
"Summarize the following in exactly 3 bullet points.
 Each bullet must start with an action verb.
 Each bullet must be under 15 words.
 Document: ..."
```

> Constraints aren't limiting — they're focusing. A tighter brief produces tighter output.

## The Step-Back Prompting Pattern

Before asking the model to solve a problem, ask it to identify the relevant principles first.

```python
# Phase 1: Identify relevant concepts
principles = llm.complete(
    f"What are the key principles relevant to: {problem}"
)

# Phase 2: Solve using those principles  
solution = llm.complete(
    f"Using these principles: {principles}\n\nSolve: {problem}"
)
```

This is especially powerful for math and reasoning tasks where jumping straight to the answer causes errors.

## The Output Grounding Pattern

When you need factual outputs, end your prompt with an anchor:

```
"Answer based only on the provided context.
 If the answer is not in the context, say 'I don't have 
 enough information.' Do not make up facts."
```

This pattern dramatically reduces hallucination on RAG tasks.

## The Meta-Prompt Pattern

For complex tasks, write a prompt that generates the actual prompt:

```python
task_prompt = llm.complete(
    f"Write a detailed prompt for an LLM to accomplish: {task_description}\n"
    f"The prompt should include: role, constraints, examples, output format."
)
result = llm.complete(task_prompt)
```

Expensive (two LLM calls) but the quality improvement for hard tasks is remarkable.

## What Doesn't Generalize

**Magic words** like "take a deep breath" or "think step by step" improve some tasks and hurt others. Always eval on your specific task before committing to any pattern. The pattern that works for math might actively hurt your classification task.
