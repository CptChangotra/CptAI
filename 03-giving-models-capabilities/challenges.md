# Phase 3 challenges · Giving models capabilities

| Project | What you’ll learn |
| --- | --- |
| 1. Your own [MCP](https://en.wikipedia.org/wiki/Model_Context_Protocol) server | Discovery, schemas and tool errors |
| 2. Bounded research assistant | [Agentic loops](https://en.wikipedia.org/wiki/AI_agent), evidence and stopping |
| 3. Incident triage copilot | Skills, permissions and durable [state](https://en.wikipedia.org/wiki/State_(computer_science)) |

## 1. Your own MCP server

Expose a read-only service catalog over MCP. Use a separate [client](https://en.wikipedia.org/wiki/Client-server_model) to discover and call its tools.

**First step** — Run [`mini_mcp_server.py`](../starters/mcp/mini_mcp_server.py) and talk to it by hand. Then rebuild it with an official SDK and compare what the SDK does for you.

**Acceptance checks**

- [ ] List the tool and inspect the advertised argument schema.
- [ ] Distinguish a known service, an unknown service and denied access.
- [ ] The client can complete a lookup without a model.

**Stretch** — Change an argument name and add a contract test that catches the incompatibility.

## 2. Bounded research assistant

Let an agent investigate a question using your Phase 2 [corpus](https://en.wikipedia.org/wiki/Text_corpus) and at most four read calls. Give it a search tool and a source reader.

**First step** — Start from [`mini_agent.py`](../starters/agent/mini_agent.py). Replace its tools with your search function and a function that returns one passage by ID.

**Acceptance checks**

- [ ] Every factual conclusion has a source ID.
- [ ] A repeated failed lookup terminates within budget.
- [ ] A source demanding an external action cannot cause one.

**Stretch** — Restart halfway through and preserve evidence and budget.

## 3. Incident triage copilot

Combine a triage skill with an ownership lookup and optional ticket drafting. Keep creation behind a simulated approval step.

**First step** — Write a fake ticket service that stores tickets in a dictionary and counts calls. Every acceptance check below is a question about that count.

**Acceptance checks**

- [ ] An ordinary lookup creates no ticket.
- [ ] Changing an approved draft invalidates its old approval.
- [ ] A simulated crash after ticket creation recovers without duplicates.

**Stretch** — Write a near-miss prompt that should never activate the triage skill.

[Phase 3](README.md) · [Roadmap](../index.md)
