# Multi-agent architectures

**Predict first** — Three assistants independently recommend Platform. All three read the same stale catalog. How many independent sources support the answer?

**Need** — Break a task into investigations that require separate decisions, context or capabilities.  
**Why it helps** — Workers can explore independent branches in [parallel](https://en.wikipedia.org/wiki/Parallel_computing) and return compact findings.\
**How it works** — A coordinator defines scoped tasks, allocates a shared budget, collects evidence and resolves disagreements.

**In code**, a second agent is another call to `run` from [Topic 08](../../03-giving-models-capabilities/08-agents/README.md#the-agentic-loop) with its own messages, tools and budget. The lead agent often sees it as one more tool. It sends a task description and gets a short result back. The main benefit is separate context. A worker can read fifty files and return three sentences.

## When another agent earns its cost

If you already know you need the catalog and deployment log, run two functions [concurrently](https://en.wikipedia.org/wiki/Concurrent_computing). A separate [agent](https://en.wikipedia.org/wiki/AI_agent) is useful when each branch must decide what to inspect next. For example, a metrics investigator chooses which spans to compare while a deployment investigator follows service aliases through historical records.

| Pattern | Where decisions live | Common failure |
| --- | --- | --- |
| Coordinator and workers | A lead assigns subgoals and combines results. | Workers duplicate one another's searches. |
| Handoff | A specialist takes over the next part of the task. | The original constraint disappears during transfer. |
| Propose and verify | One agent proposes a change. A second checks it against evidence. | Both accept the same flawed assumption. |

Give each worker just the context and tools required for its subtask. Shared access to the full transcript can spread the same mistake and duplicate token consumption.

```mermaid
flowchart TD
    accTitle: A coordinator divides one budget between independent investigations
    L["Lead · 12 total calls"] -->|5 calls| C["Catalog worker"]
    L -->|5 calls| H["History worker"]
    C -->|C9 at 10:45| S["Lead compares evidence"]
    H -->|C7 at 10:00| S
    L -->|Reserve 2 calls| S
    S --> A["Ownership at incident time"]
```

[Multi Agent Systems Explained (IBM Technology)](https://www.youtube.com/watch?v=sWH0T4Zez6I)

## Trace one disagreement

The lead asks which team owned token-store **at 10:00**. The catalog worker returns Team B. The deployment worker returns Team A. A majority vote has no way to tell whether either answered the actual question.

```text
Catalog worker     Team B, live catalog C9, observed 10:45
Deployment worker  Team A, snapshot C7, effective 09:00 to 10:15
Coordinator        Team A at onset. Verify current routing separately.
```

Preserving effective times resolves the disagreement. If neither source covered 10:00, report that gap. A useful handoff carries the subquestion, scope, source IDs, relevant timestamps, findings and unresolved uncertainty. Leave external [side effects](https://en.wikipedia.org/wiki/Side_effect_(computer_science)) with one authorized owner so two workers cannot independently open the same ticket.

```mermaid
sequenceDiagram
    accTitle: A handoff transfers responsibility along with the evidence
    participant L as Lead
    participant H as Historian
    participant R as Reviewer
    L->>H: Find the owner at 10:00
    H->>R: C7, Team A, valid 09:00 to 10:15
    R->>R: Compare effective times with C9
    R-->>L: Team A at onset, Team B now
```

A worker starts without the lead's context, so a vague brief is the most common cause of poor results. Compare “look into token-store” with this.

```text
Question   Which team owned token-store at 2026-10-12 10:00 UTC?
Sources    Deployment snapshots only. Another worker has the live catalog.
Budget     5 calls
Return     Team, source ID, the period the record covers, anything unresolved
```

## Count the coordination cost

Tokens come first. Anthropic reports that in its own data, agents used about four times as many tokens as chat and [multi-agent systems about fifteen times as many](https://www.anthropic.com/engineering/multi-agent-research-system). The result has to be worth that. Research across many independent sources often is. Coding tasks, where every part depends on the others, often are not.

Suppose planning takes one second, branches take four and six seconds, and combining the results takes two. Sequential work takes thirteen seconds. With independent branches and available capacity, the ideal parallel time is nine. If both branches share a rate-limited service, the speedup can disappear.

Give the whole task a common deadline and budget. With twelve calls available, reserving two for the coordinator and five per worker accounts for all twelve. Retries consume those same allocations. If a branch fails, the lead must not confuse “we could not check” with “we checked and found nothing”.

**System test** — Compare a single agent, parallel fixed calls and two [investigative agents](https://en.wikipedia.org/wiki/Multi-agent_system) on the same [fixtures](https://en.wikipedia.org/wiki/Test_fixture), total call limit and grading rules. Include conflicting timestamps and an unavailable worker. Inspect duplicate calls, valid citations, end-to-end time and cost. Keep the simplest design that meets the goal.

## Check yourself

1. Do three agents citing C9 provide three independent sources?
2. Which stage limits the ideal parallel example?
3. When would you use an ordinary function as verifier?

<details>
<summary>Worked answers</summary>

1. No. They provide three readings of one source. Check whether C9 covers the requested time.
2. The six-second branch determines when the results can be combined. Shortening the four-second branch alone does not help.
3. When the requirement is mechanically decidable, such as checking timestamps or running an independent [regression test](https://en.wikipedia.org/wiki/Regression_testing).

</details>

## In short

- Use a second agent when a branch needs its own decisions and its own context.
- If the steps are known, parallel function calls are simpler.
- Agreement means little when everybody read the same source.
- Give each worker a question, its sources, a budget and a result format.

[Multi-agent research architecture](https://www.anthropic.com/engineering/multi-agent-research-system) · [Agent patterns](https://www.anthropic.com/engineering/building-effective-agents) · [DeepLearning.AI · Multi AI Agent Systems with crewAI](https://www.deeplearning.ai/short-courses/multi-ai-agent-systems-with-crewai/) · [Exercise sheet 18 (PDF)](../../frontend/downloads/sheets/18-multi-agent-systems.pdf)

---

← [17 · Agentic engineering](../../04-reliable-systems/17-agentic-engineering/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [19 · Fine-tuning, LoRA and distillation](../19-fine-tuning/README.md) →
