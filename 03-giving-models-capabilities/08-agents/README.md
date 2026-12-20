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

### Workflows to try first

Many products described as agents work better as one of these. The names follow Anthropic's [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents).

| Pattern | Shape | Example |
| --- | --- | --- |
| Prompt chaining | Output of one call feeds the next, with a check in between | Extract the incident time, validate it, then summarize |
| Routing | Classify first, then use a specialized prompt | Billing question or outage report? |
| Parallelization | Independent calls at once, then combine | Check five logs separately |
| Orchestrator and workers | One call splits the task at runtime, others do the parts | Edit an unknown number of files |
| Evaluator and optimizer | One call drafts, another critiques, repeat until it passes | Refine a report against a checklist |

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

At each step the model sees only what is in its input and picks one action. Most of the real system stays hidden from it. A tool call reveals a little more and costs time and money.

The term sounds bigger than the code. This is a complete agent, slightly shortened from [`mini_agent.py`](../../starters/agent/mini_agent.py).

```python
def run(model, goal):
    messages = [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": goal},
    ]
    calls_used = 0
    for turn in range(MAX_TURNS):
        # 1. The model proposes.
        reply = model(messages)
        messages.append(reply)

        # 2. No proposal means it is done.
        if not reply.get("tool_calls"):
            return reply["content"]

        for proposal in reply["tool_calls"]:
            call = proposal["function"]
            # 3. The harness decides. Errors come back as data.
            if calls_used >= MAX_TOOL_CALLS:
                observation = {"status": "rejected"}
            else:
                calls_used += 1
                observation = execute(call["name"], call["arguments"])
            # 4. The result goes back in.
            messages.append({
                "role": "tool",
                "tool_name": call["name"],
                "content": json.dumps(observation),
            })
    return None  # Out of turns. Report partial evidence.
```

Everything here except `model(messages)` is called the **[harness](../10-harnesses/README.md)**. `model` is any function that takes messages and returns one, such as a wrapper around `chat` from Topic 02. The starter ships with a scripted stand-in, so it runs without a model.

Three experiments teach more than another diagram. Predict each result first.

1. Delete the line that appends the tool result. What does the model do on turn two?
2. Let the `TimeoutError` escape from `execute` instead of returning it as data.
3. Remove the tool budget and run the stubborn model. What stops it now?

Between calls, the application must make prior observations available again. A model cannot use a result that never reaches its input. Keep exact identifiers and timestamps in structured state when summarizing older history.

Say what counts as done. The loop should end when there is enough evidence for the decision, when no useful action is left, or when the harness stops it.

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

**Count the right thing.** The loop allows six model turns and three tool calls. Finishing uses a turn without calling a tool, and one turn can propose several calls. Track model turns, tool executions and elapsed time separately. See [where limits are enforced](../10-harnesses/README.md#where-the-limit-actually-holds) and [guardrails](../11-guardrails/README.md).

## Watch the decision change

| Observation so far | Next action | Why this one? |
| --- | --- | --- |
| Registration timed out at 10:00. | Query recent downstream changes. | A rollout near the onset gives a testable hypothesis. |
| D42 changed token-store at 09:52. | Compare latency before and after the rollout. | A recent change might be coincidental. |
| Only instances running D42 show a latency spike. | Look up token-store ownership. | There is enough evidence to route the investigation. |
| Platform owns token-store. | Report the path, change and measurement. | The user asked whom to contact. A rollback exceeds the task. |

## Tools are the agent's user interface

The model knows a tool only by its name, description and parameters. Write them for a new colleague who cannot ask you questions.

| Weak | Better |
| --- | --- |
| `query(q)` · “Runs a query.” | `lookup_owner(service_id)` · “Return the owning team for one service. Needs the exact catalog ID, for example token-store.” |
| Returns 4,000 lines of raw logs | Returns the first failure, a count and an ID for fetching more |
| `Error 500` | `Catalog unavailable. Retry once or use lookup_directory.` |
| Three tools that overlap | One tool per decision the model has to make |

## When is more autonomy useful?

Ask **“What result from this next call could change my answer?”** If every possible result leads to the same decision, skip the call. If you can specify every useful branch cheaply, prefer a workflow. An agent becomes attractive when an investigation could go many ways and judging a result is easier than writing down every step in advance.

**Failure pattern** — A model keeps collecting evidence because the goal says “investigate thoroughly.” Specify what qualifies as done. For this incident, a supported routing recommendation or an explicit evidence gap is a useful endpoint.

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

## In short

- In a workflow, code picks the next step. In an agent, the model does.
- The loop is propose, check, run, add the result, repeat.
- A result that is not in the next input does not exist for the model.
- Set limits, say what counts as done, and write tool descriptions with care.

[Workflows and agents](https://www.anthropic.com/engineering/building-effective-agents) · [Runnable starter (`mini_agent.py`)](../../starters/agent/mini_agent.py) · [MCP tool calls](../07-mcp/README.md) · [All notes](../../index.md) · [DeepLearning.AI · AI Agents in LangGraph](https://www.deeplearning.ai/short-courses/ai-agents-in-langgraph/) · [Exercise sheet 08 (PDF)](../../frontend/downloads/sheets/08-agents.pdf)

---

← [07 · Model Context Protocol](../07-mcp/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [09 · Memory and state management](../09-memory-and-state/README.md) →
