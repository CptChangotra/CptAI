# MCP · Model Context Protocol

*Last reviewed December 2026. This area changes quickly, so check current vendor docs for version-specific details.*

**Predict first** — You can see a tool in the server’s catalog, yet the assistant never calls it. Which components could explain that?

**Need** — Several [AI](https://en.wikipedia.org/wiki/Artificial_intelligence) applications need access to the same tools and data.\
**Why it helps** — Each application can discover available operations and their input formats through a common protocol.  
**How it works** — A host uses an [MCP](https://en.wikipedia.org/wiki/Model_Context_Protocol) [client](https://en.wikipedia.org/wiki/Client-server_model) to talk to a server. The server translates requests into backend operations.

## Why a function alone stops being enough

You wrote `recent_changes(service, minutes)` for a terminal assistant. Now an [IDE](https://en.wikipedia.org/wiki/Integrated_development_environment) assistant and a desktop app need it too. Each application needs to learn the function's name, arguments, result format and error behavior. Adding monitoring and issue tracking multiplies the work.

With **N applications and M systems**, pairwise integrations can require up to **N × M** adapters. A shared protocol moves much of that work toward **N client implementations + M servers**. You still need each backend's business logic and permissions.

[Why we built—and donated—MCP (Anthropic)](https://www.youtube.com/watch?v=PLyCki2K0Lg)

## Who does what?

```mermaid
flowchart TD
    accTitle: The host connects the model to an MCP client
    U["User"] --> H["Host application"]
    H <-->|Messages and proposals| M["Model"]
    H <-->|Approved calls and results| C["MCP client"]
    C <-->|MCP over stdio or HTTP| S["MCP server"]
    S <-->|Backend API| B["Service catalog"]
```

| Component | Responsibility |
| --- | --- |
| Host | Manages the conversation, selects tools to expose, applies policy and decides what goes back to the model. |
| Client | Speaks MCP to a server and matches responses to requests. |
| Server | Advertises capabilities, validates inputs, checks access and calls the underlying system. |
| Model | Can suggest a call based on the descriptions provided by the host. A program can also call a tool directly. |

[Model Context Protocol Explained (Prompt Engineering)](https://www.youtube.com/watch?v=rmphqjsc4Po)

[What is MCP? Integrate AI Agents with Databases & APIs (IBM Technology)](https://www.youtube.com/watch?v=eur8dUO9mvE)

## Follow one tool call

1. **Discover.** The client asks for `tools/list`. The server advertises `recent_changes` with a description and an input schema requiring a service ID and a time window.
2. **Choose.** The host presents eligible tools to the model. The model proposes checking the last 30 minutes for `registration`.
3. **Dispatch.** The host checks the request. The client sends `tools/call`. Here are the method and parameters only, with the [JSON-RPC](https://en.wikipedia.org/wiki/JSON-RPC) envelope and version metadata omitted.

```json
{
  "method": "tools/call",
  "params": {
    "name": "recent_changes",
    "arguments": {"service": "registration", "minutes": 30}
  }
}
```

4. **Execute.** The server looks up downstream deployments, perhaps using [a Neo4j traversal](../../02-giving-models-knowledge/06-graphrag-neo4j/README.md). It returns evidence such as `registration → identity → token-store` and `D42 at 09:52 UTC`.
5. **Observe.** The host passes the result back to the model. The model can answer or propose another lookup.

A model provider's **[function calling](https://en.wikipedia.org/wiki/Large_language_model#Tool_use)** format covers how the model proposes an operation. **MCP** covers how the application discovers and communicates with the external provider of that operation. The host can translate between the two.

```mermaid
sequenceDiagram
    accTitle: Discovery and execution are separate exchanges
    participant H as Host
    participant C as Client
    participant S as Server
    C->>S: tools/list
    S-->>C: Names and schemas
    C-->>H: Available tools
    H->>H: Select and validate request
    H->>C: Invoke recent_changes
    C->>S: tools/call
    S-->>C: D42 on token-store
    C-->>H: Structured result
```

## Quick lookup

| Server primitive | Use it for | Example |
| --- | --- | --- |
| Tool | Executing an operation, including a read-only query | `recent_changes(...)` |
| Resource | Reading data addressed by a [URI](https://en.wikipedia.org/wiki/Uniform_Resource_Identifier) | `catalog://services/registration` |
| Prompt | Retrieving a reusable message template | `summarize_incident` |

**Transport** — With `stdio` the host typically launches a [subprocess](https://en.wikipedia.org/wiki/Child_process). Keep [stdout](https://en.wikipedia.org/wiki/Standard_streams) for protocol messages and send diagnostics to stderr. Streamable [HTTP](https://en.wikipedia.org/wiki/HTTP) supports a separately running server.

**Version trap** — The [2025-11-25 lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle) uses `initialize` and `notifications/initialized`. The [2026-07-28 architecture](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture) describes `server/discover` and per-request metadata. Match examples to the protocol revision your client and server implement.

## When to skip it

For a single application calling its own [Python](https://en.wikipedia.org/wiki/Python_(programming_language)) function, a direct call is easier to debug. MCP earns its keep when you need interoperability, separate deployment or runtime discovery.

**Common failure** — “No deployments” and “access denied” must reach the host as different outcomes. A valid schema tells you how to form a request. The server still has to decide whether the caller may see the data.

## Isolate a missing tool call

Compare the server's advertised tools, the tools the host actually supplied to the model, the proposed call, and the request received by the server. Stop at the first mismatch. For example, a visible `tools/list` entry with no corresponding model tool points to host selection or translation. Rewriting the tool's description cannot help a model that never saw it.

**System test** — Use the same well-formed request twice. Return an empty successful result once and an access error once. Only the successful lookup supports “no matches”. Check that the host preserves the difference all the way to the final answer. [How to grade it](../../04-reliable-systems/13-evals/README.md)

## Check yourself

1. Could a scheduled Python job call an MCP tool without an LLM?
2. The model emits valid arguments. Has the database query run?
3. A server works until you add a startup banner on stdout. Which boundary would you inspect first?

<details>
<summary>Worked answers</summary>

1. Yes. A client can discover a tool and call it programmatically. The model is one possible decision maker.
2. You only know that a proposal exists. Check host approval, dispatch, server execution and the tool result. A syntactically valid request can still be denied.
3. Inspect the stdio transport. The client expects protocol messages on stdout and may try to parse the banner as one. Route diagnostics to stderr, then replay the same request.

</details>

[MCP architecture](https://modelcontextprotocol.io/docs/learn/architecture) · [How an agent chooses calls](../08-agents/README.md) · [Runnable starter (`mini_mcp_server.py`)](../../starters/mcp/mini_mcp_server.py) · [All notes](../../index.md) · [DeepLearning.AI × Anthropic · MCP](https://www.deeplearning.ai/short-courses/mcp-build-rich-context-ai-apps-with-anthropic/)

---

← [06 · GraphRAG with Neo4j](../../02-giving-models-knowledge/06-graphrag-neo4j/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [08 · Agents and the agentic loop](../08-agents/README.md) →
