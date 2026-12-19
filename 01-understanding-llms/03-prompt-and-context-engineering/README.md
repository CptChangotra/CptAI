# Prompt and context engineering

**Predict first** — A model ignores a correction buried in yesterday's logs. Would repeating “be accurate” help more than removing the superseded record?

**Need** — Give the model the task, evidence and constraints it needs for this specific decision.  
**Why it helps** — A model can follow an ambiguous instruction faithfully and still solve the wrong problem.  
**How it works** — [Prompt engineering](https://en.wikipedia.org/wiki/Prompt_engineering) changes the instructions and examples. [Context engineering](https://en.wikipedia.org/wiki/Context_engineering) decides what the application supplies on each turn, including those instructions, records, history and tools.

## Start with a failure you can explain

“Find the culprit” presupposes a known cause. Suppose the only evidence is a deployment eight minutes before the incident. A model following that request may turn a timestamp into a causal claim.

Write the contract as if another engineer had to grade the output.

```text
Task     Recommend a first team to investigate, if the records support one.
Rules    Use only the supplied records. Separate observations from hypotheses.
         If no owner is recorded, return unknown. Preserve source IDs.
Result   Team, evidence path, uncertainty and one useful follow-up.

Records
C1  registration calls identity, which calls token-store.
D42 token-store deployed at 09:52 UTC. Incident began at 10:00 UTC.
C2  Platform owns token-store.
```

A supported answer identifies Platform through C1 and C2, treats D42 as a lead and proposes comparing [latency](https://en.wikipedia.org/wiki/Latency_(engineering)) across versions. A request to identify root cause would require additional measurements.

## What should survive into the next call?

Assume 500 [tokens](https://en.wikipedia.org/wiki/Large_language_model#Tokenization) remain for evidence. Candidate inputs cost the following amounts in a toy budget.

| Input | Tokens | Decision |
| --- | --- | --- |
| Current catalog paths and owners | 160 | Keep, with source IDs. |
| Relevant deployments | 90 | Keep the incident-relative window. |
| Full logs | 3,000 | Retrieve a 180-token excerpt around the first failure. |
| Old conversation | 600 | Keep a 50-token statement of the unresolved question. |

The selected material costs 480 tokens. Keep references to omitted originals so you can check a summary. If records conflict, prefer an explicit freshness rule or report the disagreement. Position in a prompt is a poor proxy for authority.

```mermaid
flowchart TD
    accTitle: Assembling one turn under a 500-token evidence budget
    A["Catalog · 160"] --> E["Selected evidence · 480 tokens"]
    B["Deployments · 90"] --> E
    C["Log excerpt · 180"] --> E
    D["Open question · 50"] --> E
    E --> M["Model input"]
    T["Task and output rules"] --> M
    M --> R["Recommendation with source IDs"]
```

[Context Engineering for AI Agents: 4 Failure Modes (IBM Technology)](https://www.youtube.com/watch?v=BwXremQ-i6I)

## How to choose the next intervention

- **Wrong task** — Clarify the requested decision and stopping condition.
- **Wrong format** — Use a schema. Add a worked example if the [classification](https://en.wikipedia.org/wiki/Statistical_classification) boundary is unclear. Include a near-miss to demonstrate when to abstain.
- **Wrong facts** — Inspect the actual records sent. Better wording cannot recover a missing edge.
- **Wrong action** — Restrict available tools and enforce permission in the host. Delimiters help readers distinguish records from instructions but cannot enforce [access control](https://en.wikipedia.org/wiki/Access_control).

**System test** — Keep the request fixed. Remove C2. Expect the same path and an unknown owner. Next restore C2 and replace only the owner. The recommendation should change. If the answer still says Platform, check for leakage from examples, history or cached output.

## Check yourself

1. Which part of the prompt caused the original failure?
2. What would you drop first if the evidence budget shrank by 100 tokens?
3. How could a worked example hurt?

<details>
<summary>Worked answers</summary>

1. “Culprit” asks for blame even though the records only support an investigation lead.
2. Trim the log excerpt to the relevant span for a routing question. Preserve the path, owner, timestamps and pointers to the original.
3. A repeated example owner may get copied when the actual record is absent. Include unknown cases and rotate entities in evaluation.

</details>

[Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) · [Guardrails](../../03-giving-models-capabilities/11-guardrails/README.md) · [DeepLearning.AI · Prompt Engineering for Developers](https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/)

---

← [02 · LLM APIs, structured outputs and tool calls](../02-llm-apis/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [04 · Embeddings and vector search](../04-embeddings-and-vector-search/README.md) →
