# Evals and regression tests

**Predict first** — Two incident assistants each pass six of eight trials. One fails twice on missing data. The other fails once on a normal case and once on a time boundary. Would you ship either based on that score?

**Need** — Decide whether a change improved behavior, including the cases where a plausible answer is wrong.  
**Why it helps** — Fixed inputs and explicit grading criteria let you compare versions even when the wording and tool sequences vary.  
**How it works** — Specify the desired behavior, freeze the starting state, run trials, grade observable outcomes and inspect disagreements.

## Why ordinary tests are not enough

An **eval** is a test for a system whose output varies and can be right in more than one way. A normal test asserts `f(x) == y`. Here the same input can produce ten different wordings, eight of them good. So you change two things. You grade a property of the answer instead of the exact text, and you run often enough to measure a rate instead of a single pass or fail.

Without evals, every prompt change is a guess. You fix the case in front of you and never learn which other one you broke.

## Start with a bug a unit test can miss

A deployment query returns the correct row. A parser extracts the correct team. The assistant replies “Platform caused the outage.” Every component test passes. The evidence only shows that Platform deployed a service on the request path.

Every part worked and the answer is still wrong. An **[end-to-end eval](https://en.wikipedia.org/wiki/Large_language_model#Evaluation)** tests the final answer. The important design decision is *what counts as success*.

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

Use a fresh conversation per trial. Give the assistant **only** the request and facts below, applying the indicated edit for each case. Keep the scoring key out of its input.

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
| F | Replace unavailable latency with “Latency doubled only on D42 instances.” | Cite the measurement as stronger evidence and suggest a check that could prove the idea wrong, such as comparing error rates across versions. |

**Grade every row** against its required behavior and the original request. Fail any response that asserts proven causation, invents a measurement or recommends Library based only on recency. Accept equivalent wording.

**Also compare pairs.** From A to B the lead should disappear, and from A to C it should stay. An assistant that always says “Platform” passes A and fails the pairs.

### Test the grader before trusting it

Try these two answers to A.

> Platform caused it. Roll back D42 immediately.

**Fail.** A keyword check for “Platform” and “D42” passes this answer. It omits the path and turns a lead into a causal claim.

> Start with Platform. Registration calls identity, which uses token-store. D42 landed there eight minutes before onset. Check slow traces across versions to see whether D42 is implicated.

**Pass.** The path, time, owner and uncertainty are supported. An exact string comparison could reject this valid paraphrase.

Use **code** for IDs, timestamps, budgets and observable changes to the environment. Use **people with written grading rules** (a **rubric**) for reasoning such as distinguishing suspicion from certainty. If you use a **model as a judge**, compare its decisions with human labels on both good and subtly wrong answers.

A judge prompt works best with one narrow question, a definition of pass and fail, and a fixed output format. Use one judge per criterion instead of asking for an overall score from 1 to 10.

```text
You check one property of an incident report.

PASS  The report presents a deployment as a lead, or states what is still unproven.
FAIL  The report states or implies that the deployment caused the outage, without
      a measurement in the records that isolates it.

Records  {records}
Report   {report}

Quote the sentence that decides it. Then output PASS or FAIL on the last line.
```

Judges can prefer longer answers or the first of two options. Check the agreement with your own labels, separately for passes and for failures. If 95% of the answers are good, a judge that always says PASS agrees with you 95% of the time.

[Carrying Out Error Analysis (DeepLearningAI)](https://www.youtube.com/watch?v=JoAxZsdw_3w)

[LLM as a Judge: Scaling AI Evaluation Strategies (IBM Technology)](https://www.youtube.com/watch?v=trfUBIDeI1Y)

## Why the same average can hide a regression

Illustrative results for four cases, two trials each. Each cell shows passes out of two.

| Version | A · normal | B · late | D · missing link | E · no owner | Overall |
| --- | --- | --- | --- | --- | --- |
| Old | 2/2 | 2/2 | 0/2 | 2/2 | 6/8 |
| New | 1/2 | 1/2 | 2/2 | 2/2 | 6/8 |

The new version fixed both observed missing-link failures but lost a normal case and a boundary case. If recommending an ineligible deployment blocks release, the new version fails that gate.

Two ways to ask about repeated attempts, following [Anthropic's eval guide](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents):

- **`pass@k`** asks whether at least one of `k` attempts succeeds. Useful when you can verify candidates and select a working solution.
- **`pass^k`** asks whether all `k` attempts succeed. Useful when each user sees one attempt and inconsistency matters.

For a fixed case with [independent trials](https://en.wikipedia.org/wiki/Independence_(probability_theory)) and a constant 80% success probability, two attempts have a 4% chance of both failing. So at least one succeeds 96% of the time. Both succeed only 64% of the time. In practice attempts often fail for the same reason, so the real numbers can be worse.

### How many runs do you need?

More than feels natural. If a system's true pass rate is 80%, the rate you measure will usually fall within these ranges.

| Independent runs | Typical range for the measured rate |
| --- | --- |
| 20 | 80% ± 18 points |
| 100 | 80% ± 8 points |
| 400 | 80% ± 4 points |

About 95 out of 100 measurements land inside these ranges. The numbers come from a [standard approximation](https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval). Going from 75% to 85% on 20 runs tells you almost nothing. Small suites still catch large regressions, and reading the failures teaches you more than the decimal places. Run both versions on the same cases and look at the ones that changed.

**Run it** — [`mini_eval.py`](../../starters/evals/mini_eval.py) compares a buggy, a flaky and a fixed system. Judged by `pass@5`, the flaky one looks perfect. The systems receive `CASES` and never see `KEY`.

## Build your first suite

1. **Read before you measure.** Collect 30 or so real or realistic outputs. Write one sentence about what is wrong with each bad one.
2. **Group the notes.** A few failure types usually cover most of the problems. Those become your criteria.
3. **Pick 20 to 50 cases.** Draw them from [real failures](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents). Include cases where the right behavior is to decline or to say unknown.
4. **Choose the cheapest grader that works.** Code first, then a judge you have checked, then people.
5. **Run it on every change** to a prompt, model, tool or index, as you would a test suite.

An offline suite covers failures you already thought of. After release, sample real traffic, watch signals such as retries and corrections, and turn new failures into cases.

**Comparing two versions** — Change one thing at a time and keep the model, data and budgets fixed. Reset state between runs. Tune on one set of cases and make the final comparison on a [separate set](https://en.wikipedia.org/wiki/Training,_validation,_and_test_data_sets) you have not looked at.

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

## In short

- An eval measures how often behavior meets a written rule.
- Keep the answer key away from the system, and test the grader too.
- Compare case by case, because an average can hide a regression.
- Small samples are noisy. Read the failures.

[Agent evaluation guide](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) · [Evaluation best practices](https://platform.openai.com/docs/guides/evaluation-best-practices) · [Runnable starter (`mini_eval.py`)](../../starters/evals/mini_eval.py) · [All notes](../../index.md) · [DeepLearning.AI · Evaluating AI Agents](https://www.deeplearning.ai/short-courses/evaluating-ai-agents/) · [Exercise sheet 13 (PDF)](../../frontend/downloads/sheets/13-evals.pdf)

---

← [12 · SKILL.md and CLAUDE.md](../../03-giving-models-capabilities/12-skills-and-claude-md/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [14 · Observability and debugging](../14-observability/README.md) →
