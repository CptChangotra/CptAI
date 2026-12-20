# Agentic engineering

**Predict first** — A [coding agent](https://en.wikipedia.org/wiki/AI_coding_agent) fixes a time-window [bug](https://en.wikipedia.org/wiki/Software_bug) and reports “all tests pass.” You find that it changed both the implementation and the expected timestamps. What evidence would convince you the fix is correct?

**Need** — A coding agent can turn a vague requirement into a coherent [patch](https://en.wikipedia.org/wiki/Patch_(computing)) that solves a different problem.\
**Why it helps** — An independently checkable specification gives the developer and agent a shared way to decide whether the work is done.  
**How it works** — Specify the outcome, reproduce the failure, delegate a bounded change, then review the [diff](https://en.wikipedia.org/wiki/Diff) and verify the behavior.

## Which system are you engineering?

**Building an agent** means designing how a model uses tools, maintains state and decides when to stop. See [agent best practices](../16-agent-best-practices/README.md).

**[Agentic engineering](https://en.wikipedia.org/wiki/Agentic_engineering)** here means developing software with coding agents, following the usage in [Simon Willison's Agentic Engineering Patterns](https://simonwillison.net/guides/agentic-engineering-patterns/). The software you build could be a [compiler](https://en.wikipedia.org/wiki/Compiler), a PDF reader or an AI assistant.

There are two feedback loops. Inside a coding session the agent reads code, edits it, runs tests and adapts. Outside that loop, the developer decides what behavior matters, what evidence counts and whether the resulting change is acceptable. A useful way to spot a weak process is to ask **who checks the check?**

## A worked change from issue to review

### 1. Establish the contract

Users investigating an old outage see deployments relative to the current clock. The intended behavior is “show deployments during the 30 minutes immediately before the incident.” With an incident at 10:00 UTC, work out these expectations independently.

| Deployment | Expected | Reason |
| --- | --- | --- |
| 09:29:59 | Exclude | Too early |
| 09:30:00 | Include | First eligible instant |
| 09:52:00 | Include | Inside the window |
| 10:00:00 | Exclude | At onset |
| 10:01:00 | Exclude | After onset |

Changing the investigation time must leave all five decisions unchanged. This property tests the purpose of the feature even if the implementation is rewritten.

### 2. Give the agent a bounded brief

```text
Fix historical deployment lookup for incident reviews.
Use the incident timestamp as the end of the 30-minute window.
Include the lower bound and exclude the upper bound.

Trace the timestamp from the request to the query. Reproduce the
failure with a frozen clock before editing production code.
Keep the live dashboard's rolling window behavior intact.
If a caller lacks an incident timestamp, flag it for a product decision.

Return the changed files, the failing and passing test results,
and any behavior you could not verify.
```

The brief says what users should see and which nearby feature could break. It leaves the implementation open. Give the agent access to the relevant code and tests. A local query change needs no production deployment access.

### 3. Check the failure before trusting the fix

Freeze “now” at 10:45 and set the incident time to 10:00. Put only the 09:52 deployment in the [fixture](https://en.wikipedia.org/wiki/Test_fixture).

```text
Expected before the patch     test fails because the lookup returns no rows
Expected after the patch      test passes because it returns D42
Independent variation         advance the clock one day, still expect D42
```

These are illustrative expectations. A test that fails because the database cannot start gives no evidence about the timestamp defect. A test that already passes on the original code may be exercising the wrong path.

### 4. Review the diff as a skeptic

Suppose the patch contains this [assertion](https://en.wikipedia.org/wiki/Assertion_(software_development)).

```python
expected = production_window(incident_at)
assert query.window == expected
```

Both sides can agree on the same faulty calculation. Compare the returned deployment IDs against independently chosen fixtures instead. If the agent changed an existing expectation, identify which requirement justified the change. Sometimes a test encoded obsolete behavior. The contract decides.

Inspect adjacent callers too. A shared helper changed to use incident time everywhere could silently freeze the live dashboard. Verify that its window still advances when the clock advances.

### 5. Decide whether to accept

Read the diff, rerun the relevant tests in a clean environment and check the independent variation. Record which checks actually ran. If only mocked tests passed, the database behavior remains unverified. For higher-impact changes, agree on rollout monitoring and how to revert before release.

```mermaid
flowchart TD
    accTitle: An independent check sits outside the coding loop
    H["Developer defines contract"] --> F["Reproduce failure"]
    F --> A["Agent edits implementation"]
    A --> T{"Local tests pass?"}
    T -->|No| A
    T -->|Yes| V{"Independent variation passes?"}
    H -->|Reserve a separate case| V
    V -->|No| R["Return counterexample"]
    R --> A
    V -->|Yes| D["Review diff and decide"]
```

## Habits that pay off

- **Ask for a plan first** on anything that touches several files. Correcting a paragraph is cheaper than correcting a patch.
- **Give it a way to check itself.** A command that runs the tests, a type checker or a screenshot lets the agent find its own mistakes before you do.
- **Keep changes small enough to review.** You are accountable for code you merge. If you cannot explain it, it is not ready.
- **Commit before you start.** A clean working tree makes every change visible and easy to undo.
- **Start a fresh session** when the topic changes or the agent has failed twice. A context full of wrong attempts tends to produce more of them.
- **Watch new dependencies.** Models can suggest packages that do not exist, and attackers register such names. Check every package before installing it.
- **Limit access.** Keep production credentials out of reach. Text in an issue or a web page can carry [injected instructions](../../03-giving-models-capabilities/11-guardrails/README.md#the-attack-you-have-to-plan-for).

## When to delegate, split or do it yourself

| Situation | Sensible approach |
| --- | --- |
| Small edit you can make and verify immediately | Do it directly if briefing and reviewing would take longer. |
| Reproducible bug with a clear contract | Delegate the fix and keep an independent acceptance case. |
| Unclear product behavior | Use the agent to map callers and consequences. Resolve the product decision before implementing it. |
| Independent client and server changes | Agree on the interface first. Separate workspaces can isolate edits. Run an [integration check](https://en.wikipedia.org/wiki/Integration_testing) after combining them. |
| Two agents would edit the same helper | Give one ownership of the edit. The other can investigate edge cases or review the diff. |

**System test** — In a disposable copy, deliberately restore the original clock bug. The historical [regression test](https://en.wikipedia.org/wiki/Regression_testing) should fail for the expected reason. Restore the fix and check that it passes. This tests whether the test is sensitive to the defect.

[Claude Code best practices (Anthropic)](https://www.youtube.com/watch?v=gv0WHhKelSE)

## Check yourself

1. Why does fixing both “now” and the incident at 10:00 hide the bug?
2. The patch passes historical lookup tests. Which neighboring behavior still needs checking?
3. A coding agent claims it fixed a PDF export that clipped the last line. The exported file exists and opens. What independent evidence would you ask for?

<details>
<summary>Worked answers</summary>

1. Both the faulty and intended calculations use the same end time. Separate the two clocks so the implementations produce distinguishable results.
2. The live dashboard should keep using a rolling window. Advance the clock with the records fixed and verify that an old deployment ages out.
3. Render a fixture with a recognizable last line near a page boundary. Inspect the rendered page for visible, complete text and compare it with the original failure. Extracting a text string alone can miss visual clipping.

</details>

## In short

- Write down what correct means before the agent starts.
- See the test fail for the right reason before you trust that it passes.
- Use a check the agent did not write.
- Review every change. You are responsible for what you merge.

[Agentic engineering patterns](https://simonwillison.net/guides/agentic-engineering-patterns/) · [Verification and coding workflows](https://code.claude.com/docs/en/best-practices) · [Eval design](../13-evals/README.md) · [All notes](../../index.md) · [DeepLearning.AI × Anthropic · Claude Code](https://www.deeplearning.ai/short-courses/claude-code-a-highly-agentic-coding-assistant/) · [Exercise sheet 17 (PDF)](../../frontend/downloads/sheets/17-agentic-engineering.pdf)

---

← [16 · Agent best practices](../16-agent-best-practices/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [18 · Multi-agent architectures](../../05-independent-exploration/18-multi-agent-systems/README.md) →
