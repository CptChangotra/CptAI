# Best practices for building agents

**Predict first** — At 10:00 an assistant finds the right deployment. At 10:45, given the same incident and unchanged records, it finds nothing. Would you change the model, the prompt or the tool?

**Need** — A failed answer rarely tells you which component failed.  
**Why it helps** — A recorded run lets you find the earliest point where the system stopped doing what you intended.  
**How it works** — Compare with a simpler baseline, inspect the inputs and observations at each step, change one component and replay the failing cases.

## First ask whether the model needs a choice

| Requirement | Smallest design to try | What could justify more complexity? |
| --- | --- | --- |
| Identify a service owner | Catalog lookup | The same service may appear under several names that have to be [matched](https://en.wikipedia.org/wiki/Record_linkage). |
| List deployments before an incident | [Parameterized query](https://en.wikipedia.org/wiki/Prepared_statement) with explicit time bounds | Different sources may disagree. |
| Explain the returned records | One model call with a small evidence set | Missing evidence may require conditional lookups. |
| Investigate an unfamiliar failure | Bounded [agentic loop](../../03-giving-models-capabilities/08-agents/README.md#the-agentic-loop) | Separate investigations may need different tools, permissions or context. |

A second [agent](https://en.wikipedia.org/wiki/AI_agent) introduces another handoff. If two independent lookups are known in advance, ordinary [parallel](https://en.wikipedia.org/wiki/Parallel_computing) calls can do the job. Consider separate agents when each needs its own decisions and context. Compare their results against the single-agent baseline under the same total budget.

[How We Build Effective Agents — Barry Zhang, Anthropic (AI Engineer)](https://www.youtube.com/watch?v=D7_ipDqhtwk)

## Build in this order

1. Solve the task once by hand with a single model call and all the right evidence pasted in. If that fails, tools and loops will not rescue it.
2. Write ten cases and a way to grade them.
3. Replace the pasted evidence with retrieval or a tool. Compare with step 1 to see what the automation lost.
4. Add a loop only if the next step really depends on the last result.
5. Add limits, traces and permission checks before anyone else uses it.

Frameworks can save time on all of this. Write the loop yourself once first, as in [Topic 08](../../03-giving-models-capabilities/08-agents/README.md#the-agentic-loop), so that you can tell what a framework is doing when it goes wrong. Make sure it lets you see the exact prompt.

## Worked example — the clock moved

The incident starts at 10:00. D42 deployed at 09:52. The assistant calls the [MCP example tool](../../03-giving-models-capabilities/07-mcp/README.md#follow-one-tool-call), which in this example interprets “recent” relative to the server clock.

| Time of investigation | Request | Window searched | D42 found? |
| --- | --- | --- | --- |
| 10:00 | `recent_changes("registration", 30)` | 09:30 through just before 10:00 | Yes |
| 10:45 | Same arguments | 10:15 through just before 10:45 | No |

The model could ask for a larger window, but that also admits changes **after** the incident. The operation has no parameter for the time you actually care about.

Give the caller a way to express the requirement directly. For a fixed 30-minute policy, one option is:

```text
changes_before_incident(
    service_id="registration",
    incident_at="2026-10-12T10:00:00Z"
)
```

Have the server compute the interval from the incident timestamp. Document the inclusive start and exclusive end. Return the actual interval, change IDs and supporting paths. Use distinct results for a successful empty search, a [timeout](https://en.wikipedia.org/wiki/Timeout_(computing)) and an access denial.

**Why this matters** — Even a perfect model cannot pass a missing argument through a tool that has no field for it. Inspect the interface before revising the prompt. [Anthropic's tool design guide](https://www.anthropic.com/engineering/writing-tools-for-agents) covers tool descriptions, results and evaluation.

```mermaid
flowchart TD
    accTitle: Changing only the investigation clock exposes the window bug
    D["D42 at 09:52"] --> A["Incident window · 09:30 to 10:00"]
    D --> B["Rolling window · 10:15 to 10:45"]
    A --> I["Included at replay"]
    B --> X["Excluded at replay"]
```

## A debugging checklist you can use during a run

| Symptom | Inspect first | Small intervention |
| --- | --- | --- |
| Chooses the wrong tool | Names, descriptions and overlap between tools | Give similar tools distinct purposes and examples of when each applies. |
| Right tool, wrong answer | Actual arguments, units, clock and source records | Make implicit assumptions explicit in the contract. |
| Correct record returned, then forgotten | Exact input to the next model call | Preserve IDs and supporting facts in structured state. Retrieve verbose logs on demand. |
| Same lookup repeatedly | Error status and whether new information arrived | Retry transient errors within a budget. Stop or change strategy when the same input yields no progress. |
| Two agents disagree | Evidence and assumptions handed to each | Exchange source IDs and uncertainties. Check the original records before resolving the conflict. |
| Looks great but costs too much | Calls, [tokens](https://en.wikipedia.org/wiki/Large_language_model#Tokenization) and [latency](https://en.wikipedia.org/wiki/Latency_(engineering)) per successful task | Remove decisions with a fixed answer. Recheck quality on difficult cases. |
| Claims success after a failed action | Tool result and actual external state | Verify the effect before reporting completion. |

### What belongs in the next model call?

For this incident, keep the goal, timestamp, verified path, D42, unresolved owner and remaining budget. A thousand lines of unrelated logs can stay available by reference. A summary such as “deployment found” loses the exact ID needed for verification.

Discard information only when you can explain why a future decision will not need it or how to retrieve it again. [Context engineering for agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) discusses retrieval, compaction and structured notes.

## Before releasing a change

1. **Replay a baseline.** Keep normal, empty, stale and unavailable cases. Record the model, tool versions, prompt, [fixture](https://en.wikipedia.org/wiki/Test_fixture) and budgets.
2. **Inspect disagreements.** Compare per-case outcomes, unauthorized effects, cost per successful task and elapsed time. Include failed attempts in total cost.
3. **Limit exposure.** For changes that could do damage, test on recorded inputs or in read-only mode first. Decide in advance what result would make you roll back.
4. **Plan for the provider.** Models get retired, rate limits hit and outages happen. Decide whether to queue, fall back to another model or show an honest error. Run your evals on the fallback too.
5. **Keep the failure.** Remove private data and add a [regression case](https://en.wikipedia.org/wiki/Regression_testing) whenever a real incident reveals a gap. Record only the trace fields needed for diagnosis.

**System test** — Freeze the incident timestamp and catalog. Run the same request at 10:00 and 10:45. Both must return D42 and exclude a deployment at 10:01. Move D42 to exactly 10:00 and verify both runs exclude it. [More eval cases](../13-evals/README.md)

## Check yourself

1. Would doubling the search window from 30 to 60 minutes at 10:45 solve the original problem?
2. Your trace shows D42 in the tool result, but the model asks for it again. What should you inspect next?
3. A version spends €12 on ten attempts with eight successes. Another spends €10 with five successes. Which costs less per successful task?

<details>
<summary>Worked answers</summary>

1. It would recover D42 by accident. The new window starts at 09:45, losing earlier eligible changes and admitting later ones. Anchor it to the incident.
2. Inspect the model's next input. The host may have omitted or truncated the result. If the ID is present, inspect its labeling and the instructions for interpreting it.
3. The first costs €1.50 per success. The second costs €2.00. The cheaper batch delivers fewer successes per euro. Compare reliability and latency as well before choosing.

</details>

## In short

- Try the smallest design first and add parts only for a failure you can name.
- If a tool has no field for something, no prompt can fix it.
- Find the first step that went wrong and change only that.
- Before release, replay old cases and decide when you would roll back.

[Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) · [Guardrails](../../03-giving-models-capabilities/11-guardrails/README.md) · [Engineering with coding agents](../17-agentic-engineering/README.md) · [All notes](../../index.md) · [Exercise sheet 16 (PDF)](../../frontend/downloads/sheets/16-agent-best-practices.pdf)

---

← [15 · Caching, latency and cost](../15-performance-and-cost/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [17 · Agentic engineering](../17-agentic-engineering/README.md) →
