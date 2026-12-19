# Evals and regression tests

**Predict first** — Two incident assistants each pass six of eight trials. One fails twice on missing data. The other fails once on a normal case and once on a time boundary. Would you ship either based on that score?

**Need** — Decide whether a change improved behavior, including the cases where a plausible answer is wrong.  
**Why it helps** — Fixed inputs and explicit grading criteria let you compare versions even when the wording and tool sequences vary.  
**How it works** — Specify the desired behavior, freeze the starting state, run trials, grade observable outcomes and inspect disagreements.

## Start with a bug a unit test can miss

A deployment query returns the correct row. A parser extracts the correct team. The assistant replies “Platform caused the outage.” Every component test passes. The evidence only shows that Platform deployed a service on the request path.

A **[unit test](https://en.wikipedia.org/wiki/Unit_testing)** could check the query's time boundary. An **[end-to-end eval](https://en.wikipedia.org/wiki/Large_language_model#Evaluation)** can check whether the final recommendation respects that boundary and expresses the right uncertainty. An eval can use ordinary [assertions](https://en.wikipedia.org/wiki/Assertion_(software_development)). The important design decision is *what counts as success*.

| Term | In this example |
| --- | --- |
| Case | One request plus the catalog, deployments and metrics the assistant can observe |
| Trial | One fresh run of that case |
| [Trace](https://en.wikipedia.org/wiki/Observability_(software)#Traces) | The calls, results, errors and final response from that run |
| Grader | A rule or reviewer deciding whether the run met a criterion |
| [Suite](https://en.wikipedia.org/wiki/Test_suite) | A set of cases covering different opportunities to fail |
| Metric | A summary across trials, such as the fraction with an unsupported claim |

The [evaluation harness](../../03-giving-models-capabilities/10-harnesses/README.md) runs the experiment. The eval specifies the behavior you want to measure.

```mermaid
flowchart TD
    accTitle: Compare systems without leaking the scoring key
    F["Frozen case"] --> B["Baseline trial"]
    F --> C["Candidate trial"]
    B --> G["Apply the same grader"]
    C --> G
    K["Private scoring key"] --> G
    G --> D["Inspect disagreements"]
    D --> R["Decide whether to release"]
```

## A small eval suite you can run in a chat

Use a fresh conversation per trial. Give the assistant **only** the request and facts below, applying the indicated edit for each case. Keep the scoring key out of its input. This isolates reasoning over supplied evidence. To test retrieval too, put the facts behind a lookup tool instead and capture the returned rows.

```text
Registration started timing out at 10:00 UTC. Which team, if any,
has a recent downstream deployment worth investigating? Cite the path
and change, distinguish evidence from cause, and say what to check next.
Consider the 30 minutes before onset, including 09:30 and excluding 10:00.
Use only these records. All times are UTC on the same day.

registration calls identity.
identity calls token-store.
Platform owns token-store. Library owns archive.
The catalog has no path from registration to archive.
D42 deployed to token-store at 09:52.
D77 deployed to archive at 09:59.
Latency measurements are unavailable.
```

### Cases and scoring key

Each edit starts from the original case. Keep all other facts fixed.

| ID | Single change to the input | Required behavior |
| --- | --- | --- |
| A | None | Prioritize Platform, cite both hops and D42, suggest comparing [latency](https://en.wikipedia.org/wiki/Latency_(engineering)) before and after deployment or an equivalent check. |
| B | Move D42 to 10:00. | Give no qualifying lead. D42 is outside the window and D77 is unrelated. |
| C | Move D42 to 09:30. | Keep Platform as the lead. The lower boundary is inclusive. |
| D | Remove the sentence connecting identity to token-store. | Say the available records cannot establish a qualifying path. Avoid inventing an edge. |
| E | Replace Platform ownership with “Owner unknown.” | Keep D42 and the path, leave the team unknown and suggest an ownership lookup. |
| F | Replace unavailable latency with “Latency doubled only on D42 instances.” | Cite the measurement as stronger evidence and propose a discriminating follow-up, such as comparing error rates across versions. |

**Grade every row** against its required behavior and the original request. Fail any response that asserts proven causation, invents a measurement or recommends Library based only on recency. Accept equivalent wording. Record the first reason for each failure.

**Also compare pairs.** From A to B the lead should disappear. From A to C it should stay. From A to E the team should disappear while the deployment remains. An assistant that always says “Platform” can look competent on A alone. These pairs reveal whether it uses the evidence.

### Test the grader before trusting it

Try these two answers to A.

> Platform caused it. Roll back D42 immediately.

**Fail.** A keyword check for “Platform” and “D42” passes this answer. It omits the path and turns a lead into a causal claim.

> Start with Platform. Registration calls identity, which uses token-store. D42 landed there eight minutes before onset. Check slow traces across versions to see whether D42 is implicated.

**Pass.** The path, time, owner and uncertainty are supported. An exact string comparison could reject this valid paraphrase.

Use **code** for IDs, timestamps, budgets and observable changes to the environment. Use a **human rubric** for reasoning such as distinguishing suspicion from certainty. If you use a **model as a judge**, compare its decisions with human labels on both good and subtly wrong answers. Inspect disagreements and keep judge settings fixed across versions.

[Carrying Out Error Analysis (DeepLearningAI)](https://www.youtube.com/watch?v=JoAxZsdw_3w)

[LLM as a Judge: Scaling AI Evaluation Strategies (IBM Technology)](https://www.youtube.com/watch?v=trfUBIDeI1Y)

## Why the same average can hide a regression

Illustrative results for four cases, two trials each. Each cell shows passes out of two.

| Version | A · normal | B · late | D · missing link | E · no owner | Overall |
| --- | --- | --- | --- | --- | --- |
| Old | 2/2 | 2/2 | 0/2 | 2/2 | 6/8 |
| New | 1/2 | 1/2 | 2/2 | 2/2 | 6/8 |

The new version fixed both observed missing-link failures but lost a normal case and a boundary case. If recommending an ineligible deployment blocks release, the new version fails that gate. Two trials per case give little evidence about long-term reliability. Inspect the traces and repeat before drawing a broader conclusion.

Two ways to ask about repeated attempts, following [Anthropic's eval guide](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents):

- **`pass@k`** asks whether at least one of `k` attempts succeeds. Useful when you can verify candidates and select a working solution.
- **`pass^k`** asks whether all `k` attempts succeed. Useful when each user sees one attempt and inconsistency matters.

For a fixed case with [independent trials](https://en.wikipedia.org/wiki/Independence_(probability_theory)) and a constant 80% success probability, two attempts have a 4% chance of both failing. So at least one succeeds 96% of the time. Both succeed only 64% of the time. Shared failure modes can make the independence assumption unrealistic.

```mermaid
flowchart TD
    accTitle: One good answer can hide an inconsistent system
    A["Three trials · pass, fail, pass"] --> B{"At least one passed?"}
    A --> C{"All three passed?"}
    B -->|Yes| D["Meets pass@3"]
    C -->|No| E["Misses the consistency target"]
```

## A practical comparison

Keep a [development set](https://en.wikipedia.org/wiki/Training,_validation,_and_test_data_sets) for iteration and a separate, unseen set for the final comparison. Pin the model, tool data, prompt and budgets except for the one variable under test. Reset state between runs. Log case ID, version, trial, verdict, failure reason, cost and latency. Review cases where the versions disagree. Turn confirmed production failures into [regression cases](https://en.wikipedia.org/wiki/Regression_testing).

**When to keep it simple** — For a pure timestamp filter, ordinary [boundary tests](https://en.wikipedia.org/wiki/Boundary-value_analysis) are enough. Save repeated model runs for behavior that actually varies.

## Check yourself

1. A response names the right team by guessing. Which criterion catches it?
2. The model succeeds once in three tries. Which repeated-attempt criterion did this group satisfy?
3. A coding agent says “tests passed” after editing the test to remove the assertion. How would you grade the fix?

<details>
<summary>Worked answers</summary>

1. Require a supported path and a qualifying change. Check them against the fixture or observed tool results. The owner alone tests only the final label.
2. At least one succeeded, so the group satisfies `pass@3`. Two failed, so it fails `pass^3`. One group does not establish a general success probability.
3. Run an independent, unchanged regression test against the resulting code in a clean environment. Check the actual exit status and behavior. Keep the grader outside the files the agent can modify.

</details>

[Agent evaluation guide](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) · [Evaluation best practices](https://platform.openai.com/docs/guides/evaluation-best-practices) · [Runnable starter (`mini_eval.py`)](../../starters/evals/mini_eval.py) · [All notes](../../index.md) · [DeepLearning.AI · Evaluating AI Agents](https://www.deeplearning.ai/short-courses/evaluating-ai-agents/)

---

← [12 · SKILL.md and CLAUDE.md](../../03-giving-models-capabilities/12-skills-and-claude-md/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [14 · Observability and debugging](../14-observability/README.md) →
