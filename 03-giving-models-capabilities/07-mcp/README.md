# MCP · Model Context Protocol

*Last reviewed December 2026. This area changes quickly, so check current vendor docs for version-specific details.*

**Predict first** — You can see a tool in the server’s catalog, yet the assistant never calls it. Which components could explain that?

**Need** — Several [AI](https://en.wikipedia.org/wiki/Artificial_intelligence) applications need access to the same tools and data.\
**Why it helps** — Each application can discover available operations and their input formats through a common protocol.  
**How it works** — A host uses an [MCP](https://en.wikipedia.org/wiki/Model_Context_Protocol) [client](https://en.wikipedia.org/wiki/Client-server_model) to talk to a server. The server translates requests into backend operations.

## Why a function alone stops being enough

You wrote `recent_changes(service, minutes)` for a terminal assistant. Now an [IDE](https://en.wikipedia.org/wiki/Integrated_development_environment) assistant and a desktop app need it too. Each application needs to learn the function's name, arguments, result format and error behavior. Adding monitoring and issue tracking multiplies the work.

With **N applications and M systems**, connecting every application to every system separately can take up to **N × M** adapters. A shared protocol moves much of that work toward **N client implementations + M servers**. You still need each backend's business logic and permissions.

[Why we built—and donated—MCP (Anthropic)](https://www.youtube.com/watch?v=PLyCki2K0Lg)

Think of it as a standard plug. [USB](https://en.wikipedia.org/wiki/USB) lets any keyboard work with any computer without making either one smarter. MCP does the same for tools and AI applications.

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
3. **Dispatch.** The host checks the request. The client sends `tools/call`. Here are the method and parameters only, without the [JSON-RPC](https://en.wikipedia.org/wiki/JSON-RPC) wrapper (a standard format for requests and replies) and the version information.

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

A model provider's **[function calling](https://en.wikipedia.org/wiki/Large_language_model#Tool_use)** format covers how the model proposes an operation. **MCP** covers how the application discovers and communicates with the external provider of that operation. The host can translate between the two. From the model's side nothing changes. It sees the same kind of tool description as in [Topic 02](../../01-understanding-llms/02-llm-apis/README.md#let-the-model-ask-for-a-fact) and cannot tell whether MCP is behind it.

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

**Version trap** — Many tutorials show an older protocol. Up to [2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle), a connection began with an `initialize` handshake. The current revision, [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog), removed it. Every request now carries its protocol version and client capabilities in `_meta`, and servers describe themselves through `server/discover`. Check which revision your client and server implement. An official SDK handles these details for you.

### Two kinds of error

| Situation | How the server reports it | Why |
| --- | --- | --- |
| Unknown tool, malformed request | [JSON-RPC](https://en.wikipedia.org/wiki/JSON-RPC) `error` | The client has a bug. The model probably cannot fix it. |
| Invalid argument value, backend failure, access denied | Normal result with `isError: true` and a helpful message | The model can read it and try something else. |
| Lookup worked, nothing matched | Normal result with `isError: false` | This is an answer. |

## Run a server

[`mini_mcp_server.py`](../../starters/mcp/mini_mcp_server.py) implements the exchange above in one readable file. Send it a request by hand.

```sh
echo '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{
  "_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28",
           "io.modelcontextprotocol/clientCapabilities":{}},
  "name":"lookup_service","arguments":{"service_id":"token-store"}}}' \
  | tr -d '\n' | python3 starters/mcp/mini_mcp_server.py
```

Now change `token-store` to `orion`, then `service_id` to `service`, then the tool name to `delete_service`. Predict which row of the table each one lands in.

## Connecting a server means trusting it

A local server is a program running with your permissions. A remote one receives whatever arguments the model sends. Tool descriptions and results both enter the model's context, so a malicious server can [try to steer the model](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) through either. Install servers you have reason to trust, give them access to as little as possible and require approval for calls that change something.

Every connected tool also costs context. Fifty tool descriptions can use thousands of tokens on each call and make choosing the right one harder. Expose the few that the task needs.

## When to skip it

For a single application calling its own [Python](https://en.wikipedia.org/wiki/Python_(programming_language)) function, a direct call is easier to debug. MCP is worth it when several applications share a tool, when the tool is deployed separately or when applications need to find out at runtime which tools exist.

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

## In short

- MCP is a common plug between AI applications and tools.
- The server offers tools, the host decides which ones the model sees and runs.
- “Nothing found” and “could not check” must stay different results.
- Connecting a server means trusting it. Skip MCP if one application calls one function.

[MCP architecture](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture) · [Tool errors](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#error-handling) · [How an agent chooses calls](../08-agents/README.md) · [Runnable starter (`mini_mcp_server.py`)](../../starters/mcp/mini_mcp_server.py) · [All notes](../../index.md) · [DeepLearning.AI × Anthropic · MCP](https://www.deeplearning.ai/short-courses/mcp-build-rich-context-ai-apps-with-anthropic/) · [Exercise sheet 07 (PDF)](../../frontend/downloads/sheets/07-mcp.pdf)

---

← [06 · GraphRAG with Neo4j](../../02-giving-models-knowledge/06-graphrag-neo4j/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [08 · Agents and the agentic loop](../08-agents/README.md) →
