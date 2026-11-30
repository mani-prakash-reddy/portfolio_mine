# MCP Code Mode: Cutting Tool-Call Tokens by Letting the Model Write Code

Connect an agent to a handful of MCP servers and something unpleasant happens: before the user has said a word, the model's context window is already full of tool definitions. Then every tool result flows back through the model as well. Tokens are money and latency, and a large share of them turn out to be overhead.

**Code Mode** is the idea that fixes both problems: instead of calling tools one at a time, the model **writes a short program that calls them**, and a sandbox runs that program. Cloudflare introduced it in September 2025, Anthropic described the same pattern in November 2025, and in April 2026 Cloudflare shipped an MCP server for its *entire* API built on it, reportedly shrinking over 2,500 endpoints from more than 1.17 million tokens of definitions to roughly 1,000.

This post explains the problem, how Code Mode works, how to build the pattern yourself, what the numbers do and don't prove, and when it is not worth the trouble.

> [!SUMMARY]
> - Direct MCP tool calling has **two token costs**: tool definitions loaded up front, and every intermediate result passing through the model.
> - Code Mode exposes tools as a **typed code API**; the model writes a script, a **sandbox** executes it, and only the final, filtered output returns to context.
> - Reported savings range from **about a third to over 98%**, depending on the task: the big wins are on large APIs, chained calls and big results.
> - The price is a **secure execution environment**, which adds operational and security work. For a few tools and single calls, plain tool calling is fine.

## The problem: two places tokens leak

Anthropic's engineering write-up on this names both problems clearly.

**1. Tool definitions overload the context window.** Most agent clients load every tool definition into context up front. With dozens of servers and hundreds or thousands of tools, the model has to read an enormous amount of text before it reads the actual request.

**2. Intermediate results pass through the model.** Every tool result comes back through the context, even when the model is only moving data from one tool to the next. Anthropic's example: fetch a meeting transcript from one system, then write that transcript into another. The full transcript goes into the model's context on the way in and is written out again on the way out. For a long meeting, that is tens of thousands of tokens spent just copying text, with extra risk of the model garbling it.

Both costs grow with the size of the integration, which is exactly the direction real agents are heading.

## The idea: tools as a code API

Code Mode turns the interaction around:

1. Expose the tools to the model as a **typed API** (for example typed Python or TypeScript functions generated from the MCP tool schemas).
2. Give the model a way to **discover** the parts of the API it needs, without loading everything.
3. Let the model **write code** that calls the API, with loops, conditionals and filtering.
4. Run that code in a **sandbox**. Intermediate data stays in the sandbox; only what the code returns or logs comes back to the model.

```mermaid title="Direct tool calling versus Code Mode"
sequenceDiagram
  participant M as Model
  participant H as Harness
  participant S as Sandbox
  participant T as MCP servers
  Note over M,T: Direct tool calling: every result passes through the model
  M->>T: call tool A
  T-->>M: large result A
  M->>T: call tool B with A's data
  T-->>M: result B
  Note over M,T: Code Mode: the model writes one program
  M->>H: search the API for what I need
  H-->>M: just the relevant signatures
  M->>S: execute this code
  S->>T: call A, filter, call B, loop
  T-->>S: results stay inside the sandbox
  S-->>M: short final output
```

A taste of the difference. Instead of the model fetching a 10,000-row spreadsheet into its context and picking rows out mentally, it writes:

```tabs
--- python
rows = await sheets.get_sheet(sheet_id="abc123")
pending = [r for r in rows if r["status"] == "pending"]
print(f"{len(pending)} pending orders")
print(pending[:5])        # only a sample comes back to the model
--- typescript
const rows = await sheets.getSheet({ sheetId: "abc123" });
const pending = rows.filter((r) => r.status === "pending");
console.log(`${pending.length} pending orders`);
console.log(pending.slice(0, 5));      // only a sample comes back to the model
```

The model sees a count and five rows. The other 9,995 never touch the context window.

## How Cloudflare did it: a timeline

- **September 2025:** Cloudflare introduces Code Mode: agents perform tasks by writing code that calls APIs, instead of making tool calls. The sandbox is built on Cloudflare Workers.
- **November 2025:** Anthropic publishes "Code execution with MCP", describing presenting MCP servers as code APIs in a file tree the agent explores on demand, and reporting a reduction from 150,000 to 2,000 tokens (98.7%) on one example workflow.
- **March 2026:** Cloudflare's Dynamic Workers (the Worker Loader) go to open beta for paid Workers users, making it practical to spin up sandboxes on demand.
- **April 2026:** Cloudflare launches a **Code Mode MCP server for the whole Cloudflare API**. It exposes just **two tools**:
  - `search()` queries the OpenAPI spec by product area, path or metadata. The spec itself never enters the model's context.
  - `execute()` runs code written by the model against a typed SDK, handling pagination, conditionals and chained API calls in a single cycle.

That two-tool design is the cleverest part: an API that would need over a thousand times more tokens to describe as individual tools is described once, in a small fixed footprint, and explored on demand.

## What the numbers actually say

```chart
{
  "title": "Reported token reductions with Code Mode",
  "subtitle": "Each figure measures something different, so read the caption",
  "max": 100,
  "data": [
    { "label": "Simple one-event calendar task (Cloudflare demo)", "value": 32, "display": "32% fewer tokens" },
    { "label": "Complex 31-event calendar task (Cloudflare demo)", "value": 81, "display": "81% fewer tokens" },
    { "label": "Google Drive to Salesforce transfer (Anthropic example)", "value": 98.7, "display": "98.7% (150k to 2k)" },
    { "label": "Tool definitions for the full Cloudflare API", "value": 99.9, "display": "about 99.9% (1.17M to about 1k)" }
  ],
  "source": "Cloudflare and Anthropic reports, via WorkOS and InfoQ",
  "note": "Vendor-reported. The last two are single examples or fixed tool-definition costs, not typical task-level savings."
}
```

Read these carefully:

- **The 99.9% figure is a fixed cost, not a per-task result.** It counts the tokens needed to *describe* the whole Cloudflare API as native MCP tools versus the two-tool Code Mode server. It is real, but it says nothing about whether the agent finishes more tasks.
- **The 32% and 81% figures are task-level**, from a Cloudflare demo where an agent created calendar events: a simple single-event task used 32% fewer tokens, and a 31-event task used 81% fewer, where direct tool calling made 30-plus individual calls. The coverage I saw gives no absolute token counts, model or methodology.
- **The 98.7% figure is Anthropic's own worked example**, one workflow, not a benchmark. Anthropic itself frames the benefits as depending on definition size, result volume and call-chain length.
- **A token count is not a success rate.** Critics point out that fewer tokens does not prove tasks complete more reliably. Measure both.

The pattern in the data is consistent: savings are largest with **huge APIs, chained calls and big intermediate results**, and modest for simple single calls. Play with the numbers yourself:

```widget mcp-token-calculator
Interactive: adjust the number of tools, definition size, calls and result size to estimate direct tool-calling tokens versus Code Mode.
```

## Building it yourself

You do not need Cloudflare to apply the pattern. There are four pieces.

### 1. Generate a typed API from your MCP tools

Each MCP tool has a name and a JSON schema. Generate a thin wrapper per tool, so the model sees ordinary functions:

```tabs
--- python
# servers/google_drive/get_document.py  (generated, one file per tool)
from typing import TypedDict

class GetDocumentInput(TypedDict):
    document_id: str

class GetDocumentResponse(TypedDict):
    content: str

async def get_document(input: GetDocumentInput) -> GetDocumentResponse:
    """Read a document from Google Drive."""
    return await call_mcp_tool("google_drive__get_document", input)
--- typescript
// servers/google-drive/getDocument.ts  (generated, one file per tool)
export interface GetDocumentInput { documentId: string }
export interface GetDocumentResponse { content: string }

/** Read a document from Google Drive. */
export async function getDocument(input: GetDocumentInput): Promise<GetDocumentResponse> {
  return callMcpTool<GetDocumentResponse>("google_drive__get_document", input);
}
```

The generator itself is a short loop over the tool list the MCP server returns:

```python
def generate_wrapper(tool: dict) -> str:
    """tool: one entry from the MCP server's tools/list response."""
    name = tool["name"]                                   # e.g. "google_drive__get_document"
    func = name.split("__")[-1]
    params = ", ".join(f"{p}: object" for p in tool["inputSchema"].get("properties", {}))
    doc = (tool.get("description") or "").strip().replace('"""', "'")
    return (
        f"async def {func}({params}):\n"
        f'    """{doc}"""\n'
        f'    return await call_mcp_tool("{name}", locals())\n'
    )
```

### 2. Let the model discover tools on demand

Don't load the files. Either let the agent list a `servers/` directory and read only what it needs, or give it a single `search_tools(query, detail)` tool whose detail level ranges from names only, through names plus descriptions, to full schemas. This is the progressive disclosure that removes the up-front definition cost.

### 3. Run the code in a real sandbox

This is the part you must not improvise. The model's code is untrusted by definition. Cloudflare's approach is instructive:

- **V8 isolates** instead of containers: a few milliseconds to start and a few megabytes of memory, according to Cloudflare, versus hundreds of milliseconds and hundreds of megabytes for a typical container.
- **No network by default.** In the Worker Loader, the outbound network is blocked unless you grant it (`globalOutbound: null`).
- **Capabilities by binding.** The sandbox gets only the objects you hand it, for example an RPC stub to the tools it may call. It cannot call anything else.
- **Credentials stay outside.** An outbound interceptor can inject auth headers on the way out, so the code never sees the secret and cannot leak it.

```tabs
--- python
# Sketch of the pattern. `Sandbox` is a stand-in for whatever isolation you use
# (isolate, microVM, or a locked-down container): the point is the shape, not the client.
async def run_model_code(code: str, tools: dict) -> str:
    sandbox = await Sandbox.create(
        network=False,                    # no internet from inside the sandbox
        timeout_s=30, memory_mb=256,      # hard resource limits
        capabilities={"tools": tools},    # the ONLY objects the code can call
    )
    try:
        result = await sandbox.run(code)
        return result.stdout[:4000]       # cap what flows back to the model
    finally:
        await sandbox.close()
--- javascript
// Cloudflare's Worker Loader pattern: load generated code in a V8 isolate
const worker = env.LOADER.load({
  compatibilityDate: "2026-03-01",
  mainModule: "agent.js",
  modules: { "agent.js": modelWrittenCode },
  env: { TOOLS: toolsRpcStub },     // the only capability the code receives
  globalOutbound: null,             // no internet from inside the sandbox
});
const result = await worker.getEntrypoint().run(params);
```

The Python tab shows the generic shape, and the JavaScript tab is the real Cloudflare API, which is where most of the reference material (and the V8-isolate sandbox) lives.

If you are not on Cloudflare, equivalent building blocks are other isolate or microVM sandboxes, or containers with strict resource limits, no network and read-only filesystems. **Never use a plain `eval` or `exec` in your main process.**

### 4. Return only what the model needs

Make the sandbox return a compact result, log samples rather than full datasets, and cap output size. That discipline is where most of the token savings come from.

## Benefits beyond tokens

Anthropic's write-up lists several, and they are arguably as valuable as the savings:

- **Filtering and aggregation in code.** Process a huge result and show the model a summary.
- **Real control flow.** Loops, conditionals, retries and polling run as code, not as a chain of model round-trips. It also reduces time to first token.
- **Privacy-preserving data flow.** Intermediate data stays in the sandbox by default, and the harness can tokenise sensitive values, so the model sees placeholders such as `[EMAIL_1]` while real values are passed between tools behind its back.
- **State and reusable skills.** The agent can write intermediate files and save working code as reusable functions.

## The costs

- **A secure execution environment is mandatory.** Anthropic states plainly that running agent-generated code needs sandboxing, resource limits and monitoring, and that this adds operational overhead and security considerations that direct tool calls avoid.
- **The model must write correct code.** Debugging a failed script is harder than debugging a failed tool call, and models write better code in some languages than others. Cloudflare's sandbox, for example, prefers JavaScript, though it supports Python and WebAssembly more slowly.
- **Filtering raw HTTP is hard.** Cloudflare's own authors say they prefer typed RPC wrappers to intercepting arbitrary HTTP.
- **Maturity and pricing.** Dynamic Workers were an open beta on paid plans when I read the announcement, with a published price of $0.002 per unique Worker loaded per day plus normal CPU and invocation charges, waived during beta and subject to change.
- **Evidence is mostly vendor-reported.** I found no independent benchmark. Measure on your own workload.

## When to use it, and when not to

**Use Code Mode when:**
- You expose **many tools** or a **large API** (hundreds of operations or more).
- Tasks **chain** several calls, or process **large results** such as spreadsheets, logs and transcripts.
- Intermediate data is **sensitive** and shouldn't flow through the model.

**Skip it when:**
- You have **a few tools** and mostly **single calls**. The up-front cost of definitions is small and the sandbox is not worth it.
- You cannot operate a **secure sandbox**.
- Latency matters more than tokens and your calls are short.

## My take

> [!EXPERIENCE]
> I haven't run Code Mode in production, so I won't pretend to have benchmarks. What I have done is build **connector and MCP management layers** for agent platforms, and that is exactly where tool-definition bloat appears: every connector you add multiplies the definitions a model must read. That makes Code Mode's two-tool "search then execute" design the part I find most compelling, even if you never use the sandboxed execution. If I tried it, I would evaluate it the way I evaluate anything else: a golden set of real tasks, measuring **task success, tokens and latency together**.

## Frequently asked questions

### What is Cloudflare Code Mode?

An approach where the agent writes code against a typed API instead of making individual tool calls, and a sandbox runs that code. Cloudflare's MCP server for its whole API uses it with two tools, `search` and `execute`.

### How much does Code Mode reduce token usage?

Reports range from about 32% on a simple task to 81% on a complex multi-call task in Cloudflare's demo, and Anthropic reports 98.7% on one example workflow. Savings depend on the size of tool definitions, result volume and call-chain length.

### Is Code Mode safe?

Only if the code runs in a properly isolated sandbox with no network by default, narrow capabilities and credentials kept outside. Never execute model-written code in your main process.

### Do I need Cloudflare to use this pattern?

No. The pattern is generate a typed API from tool schemas, let the model discover tools on demand, and run its code in a sandbox. Cloudflare provides one convenient sandbox.

## Sources and further reading

- [Code execution with MCP: building more efficient agents](https://www.anthropic.com/engineering/code-execution-with-mcp) (Anthropic Engineering, Nov 2025)
- [Sandboxing AI agents, 100x faster](https://blog.cloudflare.com/dynamic-workers/) (Cloudflare, Dynamic Workers)
- [Cloudflare launches Code Mode MCP server to optimize token usage for AI agents](https://www.infoq.com/news/2026/04/cloudflare-code-mode-mcp-server/) (InfoQ)
- [Cloudflare: Code Mode cuts token usage by 81%](https://workos.com/blog/cloudflare-code-mode-cuts-token-usage-by-81) (WorkOS)
