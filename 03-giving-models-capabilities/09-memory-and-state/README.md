# Memory and state management

**Predict first** — The assistant remembers that you approved yesterday's message. Can it safely send today's revised draft after a restart?

**Need** — Continue unfinished work and preserve useful facts without treating every old statement as current authority.  
**Why it helps** — Explicit [state](https://en.wikipedia.org/wiki/State_(computer_science)) separates what the program knows, what the model can currently see and what must be verified again.\
**How it works** — Store typed observations and progress under scoped identifiers. Reconstruct the next model input from relevant state. Recheck mutable facts before consequential actions.

## Four things people call memory

| Layer | Lifetime | Good contents | Failure if misused |
| --- | --- | --- | --- |
| Model context | One model call | Current goal and selected evidence | An omitted result disappears from the next decision. |
| Run state | One task, possibly across restarts | Completed calls, pending steps, budgets | Restarting can repeat work or reset limits. |
| Long-term memory | Across relevant sessions | Explicit durable preferences, [provenance](https://en.wikipedia.org/wiki/Data_provenance) and expiry | A preference can leak between users or become stale. |
| Authoritative service | Independently changing | Current permissions, ownership, ticket status | A stored copy can disagree with reality. |

A transcript helps explain the conversation. To resume an operation you need to distinguish “the user mentioned sending”, “an action was authorized”, “the request was issued” and “the service confirmed delivery”.

```mermaid
flowchart TD
    accTitle: Persistent memory and current evidence enter the next turn differently
    P[("Saved preferences")] --> F["Filter by user and project"]
    F --> C["Build next model input"]
    R[("Run checkpoint")] --> C
    S["Live catalog"] -->|Current facts| C
    C --> A["Decide and act"]
    A -->|Record outcome| R
```

[The Four Types of Memory Every AI Agent Needs (IBM Technology)](https://www.youtube.com/watch?v=BacJ6sEhqMo)

## Follow a crash

For fictional incident I7, the user explicitly authorizes creating one ticket. The service supports a durable [idempotency key](https://en.wikipedia.org/wiki/Idempotence), meaning a repeat with the same key and payload can return the prior operation's result.

```mermaid
sequenceDiagram
    accTitle: Recovery after remote success and a local crash
    participant W as Worker
    participant L as Run store
    participant S as Ticket service
    W->>L: Save op-17 as pending
    W->>S: Create ticket with key op-17
    S->>S: Create T91
    Note over W,L: Crash before saving T91
    W->>L: Reload pending op-17
    W->>S: Reconcile op-17
    S-->>W: Existing ticket T91
    W->>L: Mark confirmed with T91
```

A local [checkpoint](https://en.wikipedia.org/wiki/Application_checkpointing) cannot make two independent systems commit atomically. Reconcile or use the service's documented retry semantics within their validity window. If neither exists, surface the uncertain outcome instead of blindly resending. Changed content needs a new [authorization](https://en.wikipedia.org/wiki/Authorization) decision.

[Agent Memory: LangGraph Checkpointer & Thread ID (AI For Your Work)](https://www.youtube.com/watch?v=5UQcHi538-c)

## What should enter long-term memory?

Use a small record with a scope, value, source, timestamp and invalidation rule. For example, “user A prefers [UTC](https://en.wikipedia.org/wiki/Coordinated_Universal_Time) in project P” can be scoped to that user and project. A guessed owner is a hypothesis for the current investigation. Keep it separate from a verified catalog record.

On read, filter by the authorized user and project before selecting relevant memories. On correction, supersede stale entries and update derived summaries or indexes. When the task requires fresh ownership, query the catalog. If two workers update one run, use versions or serialized writes so stale updates cannot silently replace newer state.

**When to skip [persistence](https://en.wikipedia.org/wiki/Persistence_(computer_science))** — A stateless summarizer with all inputs supplied on each call may need no durable memory. Persisting unnecessary facts creates more stale records to correct.

**System test** — Inject a crash before dispatch and again after remote success. With a fake service supporting reliable reconciliation, each run should end with one ticket. Try loading the same incident under a different user without access. Expect no previous task data.

## Check yourself

1. Can a saved transcript guarantee the model sees the last result?
2. What does pending mean after a crash?
3. Is yesterday’s approval sufficient for a revised draft?

<details>
<summary>Worked answers</summary>

1. No. The host chooses which saved items to include in the next call.
2. The local process has no confirmed outcome. The external action may have succeeded.
3. No. Recheck the intended operation, content, audience and current authorization before acting.

</details>

[Memory concepts](https://docs.langchain.com/oss/python/concepts/memory) · [Checkpointing example](https://docs.langchain.com/oss/python/langgraph/persistence) · [Harnesses](../10-harnesses/README.md) · [DeepLearning.AI · Long-Term Agentic Memory](https://www.deeplearning.ai/short-courses/long-term-agentic-memory-with-langgraph/)

---

← [08 · Agents and the agentic loop](../08-agents/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [10 · Harnesses](../10-harnesses/README.md) →
