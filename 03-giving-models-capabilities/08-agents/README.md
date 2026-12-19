# Agents

**Predict first** — A pipeline calls three different [LLMs](https://en.wikipedia.org/wiki/Large_language_model) in sequence. A second program calls one model repeatedly and lets it choose which tool to use. Which program has more control delegated to the model?

**Need** — The right next action depends on observations you do not have yet.  
**Why it helps** — A model can choose among tools and revise its plan as evidence arrives.  
**How it works** — A program repeatedly gives the model a goal, current evidence and allowed actions, then executes a selected action or returns an answer.

## When does a workflow become an agent?

Suppose registration starts timing out. You want to identify the first team to contact.

| Design | Who chooses the next step? | Example |
| --- | --- | --- |
| Single model call | The application supplies all inputs up front. | Summarize an existing incident report. |
| Workflow | Code defines the branches. | Always fetch deployments, check metrics, then summarize. |
| [Agent](https://en.wikipedia.org/wiki/AI_agent) | A model chooses actions at runtime within boundaries set by code. | Decide whether to investigate a rollout, credentials or a network issue based on new evidence. |

A workflow can branch, retry and use several models. The useful distinction is **who controls the next action**. If the branches are few and stable, encode them directly. A model decision adds [latency](https://en.wikipedia.org/wiki/Latency_(engineering)) and another opportunity for error.

[How We Build Effective Agents — Barry Zhang, Anthropic (AI Engineer)](https://www.youtube.com/watch?v=D7_ipDqhtwk)

[5 AI Agent Terms You Need to Know (IBM Technology)](https://www.youtube.com/watch?v=k5jYwyhDMxA)

## The agentic loop

Imagine asking a model to name a service owner. It proposes `lookup_owner("token-store")`. At this point it has generated a request. Who runs the lookup, gives it the result, and asks it what to do next?

That repeated exchange is the **[agentic loop](https://en.wikipedia.org/wiki/Large_language_model#Agency)**. The host runs the loop. The model chooses among the actions the host makes available.

```mermaid
flowchart TD
    accTitle: An agent loops only while more evidence is needed and permitted
    S["Goal, evidence and budget"] --> M{"Model proposes"}
    M -->|Finish| V["Verify answer or report gaps"]
    M -->|Tool call| G{"Allowed and within budget?"}
    G -->|No| B["Reject or pause"]
    G -->|Yes| A["Execute tool"]
    A --> O["Record result or error"]
    O --> S
```

Think of the model as a **[policy](https://en.wikipedia.org/wiki/Reinforcement_learning)** that maps visible [state](https://en.wikipedia.org/wiki/State_(computer_science)) to an action. The environment is only [partially observable](https://en.wikipedia.org/wiki/Partially_observable_Markov_decision_process). A tool call buys information at some cost.

```python
# Pseudocode. The harness owns execution and limits.
state = start(goal)
for step in range(6):
    action = model.choose(context(state), allowed_tools(state))
    if action.kind == "finish":
        return verify_or_report_gaps(action.answer, state.evidence)
    observation = harness.validate_and_execute(action)
    state.record(action, observation)
return report_partial_result(state)
```

Between calls, the application must make prior observations available again. A model cannot use a result that never reaches its input. Keep exact identifiers and timestamps in structured state when summarizing older history.

- **Goal** — Identify a team to contact and give supporting evidence.
- **Actions** — Look up dependencies, deployments, latency or ownership. Finish with a supported answer or explain what is missing.
- **Observation** — The actual tool result, including errors.
- **Stop condition** — Enough evidence for the requested decision, no useful action left, or a hard limit imposed by the [harness](../10-harnesses/README.md).

### Trace the feedback

Consider two runs that start with identical context. The agent knows D42 affected token-store and has two tool calls left.

| Moment | Run A | Run B |
| --- | --- | --- |
| Model proposes | Look up token-store ownership | Same request |
| Tool returns | Owner is Platform | Catalog timed out |
| State after dispatch | Verified owner, one call left | Owner unknown, one call left |
| Next model decision | Finish with a supported recommendation | Try a permitted fallback such as the on-call directory |
| If the fallback also fails | Already finished | Return the evidence and identify the missing owner |

**What closes the loop?** The first result changes the next decision. If the host logs the result but leaves it out of the model's next input, the [trace](https://en.wikipedia.org/wiki/Observability_(software)#Traces) can show success while the model asks the same question again. Inspect the actual context sent on turn two.

**Count the right thing.** The [pseudocode](https://en.wikipedia.org/wiki/Pseudocode) allows six model decisions. A finish decision consumes one iteration without calling a tool. Other designs allow several tool calls per decision. Track model turns, tool executions and elapsed time separately. See [where limits are enforced](../10-harnesses/README.md#where-the-limit-actually-holds) and [guardrails](../11-guardrails/README.md).

## Watch the decision change

| Observation so far | Next action | Why this one? |
| --- | --- | --- |
| Registration timed out at 10:00. | Query recent downstream changes. | A rollout near the onset gives a testable hypothesis. |
| D42 changed token-store at 09:52. | Compare latency before and after the rollout. | A recent change might be coincidental. |
| Only instances running D42 show a latency spike. | Look up token-store ownership. | There is enough evidence to route the investigation. |
| Platform owns token-store. | Report the path, change and measurement. | The user asked whom to contact. A rollback exceeds the task. |

**Counterfactual** — If token-store latency stayed flat, inspect traces for the first slow span along the registration path. If the metrics call timed out, latency is unknown. Those observations should lead to different decisions.

## When is more autonomy useful?

Ask **“What result from this next call could change my answer?”** If every possible result leads to the same decision, skip the call. If you can specify every useful branch cheaply, prefer a workflow. An agent becomes attractive when there are many plausible investigative paths and evaluating a result is easier than prescribing each step.

**Failure pattern** — A model keeps collecting evidence because the goal says “investigate thoroughly.” Specify what qualifies as done. For this incident, a supported routing recommendation or an explicit evidence gap is a useful endpoint.

## A small change that changes the design

Consider two ways to react to a [timeout](https://en.wikipedia.org/wiki/Timeout_(computing)).

```mermaid
flowchart TD
    accTitle: Who chooses the next action after a timeout?
    T["Catalog timeout"] --> W["Workflow follows fixed retry rule"]
    T --> A["Agent sees error and budget"]
    W --> R["Retry once"]
    A -->|One possible choice| L["Look up traces instead"]
    A -->|Another choice| R
    R -->|Still unavailable| U["Report the gap"]
```

Both designs could produce the same trace if the model chose to retry. To identify the architecture, inspect **where the branch was chosen**. In a hybrid system, code can own the retry policy while a model chooses the investigation strategy.

**System test** — Give the agent a complete answer with a verified owner, path and change. Then remove only the owner and make an ownership tool available. Expect it to finish in the first case and seek the missing fact in the second, within budget. [How to grade it](../../04-reliable-systems/13-evals/README.md)

## Check yourself

1. Does a workflow become an agent when one step uses an LLM to summarize a log?
2. A tool returns an empty list in one run and times out in the next. How should the agent's state differ?
3. A coding agent can either rerun the same deterministic failing test or inspect the first failing assertion. Which would you choose and what could change your mind?

<details>
<summary>Worked answers</summary>

1. The key is who picks the next action. Fixed sequencing remains a workflow even with three model calls. Allowing one model to decide which tool to use delegates that choice.
2. The first run observed no matches within the query's scope. The second learned that the lookup failed. Treating both as empty would falsely rule out possibilities.
3. Inspect the assertion. With identical deterministic inputs, another run adds little information. Evidence of flaky timing, changed state or a transient dependency failure could make a rerun useful.

</details>

[Workflows and agents](https://www.anthropic.com/engineering/building-effective-agents) · [MCP tool calls](../07-mcp/README.md) · [All notes](../../index.md) · [DeepLearning.AI · AI Agents in LangGraph](https://www.deeplearning.ai/short-courses/ai-agents-in-langgraph/)

---

← [07 · Model Context Protocol](../07-mcp/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [09 · Memory and state management](../09-memory-and-state/README.md) →
