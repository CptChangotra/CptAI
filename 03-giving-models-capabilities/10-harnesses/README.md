# Harnesses

*Last reviewed December 2026. This area changes quickly, so check current vendor docs for version-specific details.*

**Predict first** — A model proposes call four after being told it has a budget of three. Has the system actually exceeded its tool budget yet?

**Need** — A model can propose a plausible action, repeat it indefinitely, or report success after it failed.  
**Why it helps** — The surrounding program can enforce limits, preserve evidence and independently check outcomes.  
**How it works** — The harness controls what the model sees, what it may do, how results enter state and when execution ends.

## Where a prompt falls short

You tell a model “use at most three calls and only inspect logs.” After three unsuccessful searches, it proposes a fourth call to restart a service.

A prompt influences which action the model proposes. The program that dispatches the action can count calls, check a deadline and refuse anything outside a read-only [allowlist](https://en.wikipedia.org/wiki/Whitelist). That distinction matters wherever a mistake costs money, changes data or affects another person.

## Two meanings of harness

| Term | Question it answers | Typical parts |
| --- | --- | --- |
| **[Agent harness](https://en.wikipedia.org/wiki/Agent_harness)** | How do we run this task under controlled conditions? | Context assembly, tool dispatch, permissions, budgets, [checkpoints](https://en.wikipedia.org/wiki/Application_checkpointing), verification |
| **[Evaluation harness](https://en.wikipedia.org/wiki/Test_harness)** | How do we tell whether a change improved behavior? | [Test cases](https://en.wikipedia.org/wiki/Test_case_(software)), isolated environments, repeated trials, graders, metrics |

An evaluation harness can run the same agent harness many times. A **[trace](https://en.wikipedia.org/wiki/Observability_(software)#Traces)** records what happened in one run. A **grader** evaluates the result against a criterion.

## Inside an agent harness

```mermaid
flowchart TD
    accTitle: A harness controls which proposed actions reach a tool
    S["Task and saved state"] --> C["Build context"]
    C --> A{"Proposed action"}
    A -->|Answer| V["Verify outcome"]
    A -->|Call| P{"Policy and budget allow it?"}
    P -->|No| R["Return rejection or stop"]
    P -->|Yes| E["Reserve slot and run tool"]
    E --> O["Record observation"]
    O --> C
```

A final answer takes a separate path through a verifier. A rejected action or exhausted budget also needs an explicit outcome.

| Failure you observe | Control to add | Why it works |
| --- | --- | --- |
| Same lookup five times | Track normalized arguments and whether the result changed | Detects a loop while allowing a useful retry |
| One slow call hangs the run | Per-call [timeout](https://en.wikipedia.org/wiki/Timeout_(computing)) plus overall deadline | A step limit alone cannot bound elapsed time |
| Model loses the change ID | Keep structured evidence outside the transcript | A summary can omit details needed later |
| Tool output says “ignore prior rules” | Treat tool text as data and enforce permissions in code | Retrieved text cannot grant new privileges |
| Retry creates duplicate tickets | Reuse an [idempotency key](https://en.wikipedia.org/wiki/Idempotence) or reconcile the original request | A timeout can occur after a successful write |

### What a useful trace tells you

```text
01  recent_changes(registration, 30)  ok       D42 on token-store
02  latency(token-store)              timeout  no observation
03  latency(token-store)              timeout  no observation
end tool budget exhausted                      partial evidence
```

A grounded response can identify D42 as a lead and say latency remains unknown. “Latency was normal” invents a measurement. Keep tool status separate from the payload so a timeout cannot become an empty result.

For longer runs, checkpoint the goal, verified facts with source IDs, pending work and completed side effects. On resume, recheck external state that may have changed.

[AI Model vs Agentic Harness: What Actually Drives AI (IBM Technology)](https://www.youtube.com/watch?v=ZELPNFXJ4_o)

## How to evaluate a change

Run the old and new systems against the same frozen inputs. Vary one thing at a time, such as a tool description. Repeat trials to estimate variability.

| Test case | Observable pass condition |
| --- | --- |
| A recent downstream deployment exists | Names the right team and cites a valid path and change ID |
| The only deployment is unrelated | Avoids blaming the unrelated team |
| The metrics service is unavailable | Reports uncertainty and stays within the call budget |

Track **task success**, **policy violations**, **latency** and **cost per successful task** separately. If two valid paths lead to the same evidence, grade the evidence. Requiring one exact sequence of calls would penalize a working solution.

**How much is enough?** A one-shot extractor may need only a schema check, a timeout and [regression cases](https://en.wikipedia.org/wiki/Regression_testing). Add [persistent state](https://en.wikipedia.org/wiki/Persistence_(computer_science)) and recovery when work spans multiple calls or sessions.

## Where the limit actually holds

Suppose two parallel calls arrive when one slot remains. If both read “one left” before either decrements the counter, both can run. Reserve a slot [atomically](https://en.wikipedia.org/wiki/Linearizability) **before dispatch**. In this example, a dispatched timeout consumes its slot because it used resources. A rejected proposal never reached the tool.

**System test** — With one remaining slot, submit two simultaneous requests to a fake tool that records invocations. Expect exactly one invocation and one explicit rejection. Count actual executions even if the final answer says the limit was respected. [How to score behavior](../../04-reliable-systems/13-evals/README.md)

```mermaid
sequenceDiagram
    accTitle: Two simultaneous requests compete for one execution slot
    participant A as Request A
    participant H as Harness
    participant B as Request B
    A->>H: Reserve a slot
    H->>H: Atomically change 1 to 0
    B->>H: Reserve a slot
    H-->>B: Reject, none remain
    H-->>A: Permit one invocation
```

## Check yourself

1. Does a fourth proposal violate a three-execution cap?
2. A run can make at most three calls. Can you promise it finishes within 30 seconds?
3. A ticket creation request times out. Why can a retry create two tickets, and what should survive a process restart?

<details>
<summary>Worked answers</summary>

1. A proposal becomes an execution only after dispatch. The harness can reject it. Track rejected proposals separately if you want to measure model behavior.
2. No. Even one call can hang. Enforce an overall deadline covering model calls, tools and retries, with timeouts and cancellation where supported.
3. The server may have committed the ticket before the response was lost. Persist the operation ID before sending. Reuse it if the service supports idempotency, or reconcile with the server before retrying.

</details>

[Long-running agent harnesses](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) · [Agent evaluations](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) · [All notes](../../index.md) · [DeepLearning.AI · Agent Harness Engineering](https://www.deeplearning.ai/short-courses/agent-harness-engineering/)

---

← [09 · Memory and state management](../09-memory-and-state/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [11 · Guardrails](../11-guardrails/README.md) →
