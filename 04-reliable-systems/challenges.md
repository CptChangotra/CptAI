# Phase 4 challenges · Engineering reliable systems

| Project | What you’ll learn |
| --- | --- |
| 1. Incident eval runner | [Regression suites](https://en.wikipedia.org/wiki/Regression_testing), [traces](https://en.wikipedia.org/wiki/Observability_(software)#Traces) and grading |
| 2. Trace and optimize a [RAG](https://en.wikipedia.org/wiki/Retrieval-augmented_generation) service | [Instrumentation](https://en.wikipedia.org/wiki/Observability_(software)#Instrumentation), [caching](https://en.wikipedia.org/wiki/Cache_(computing)) and [latency](https://en.wikipedia.org/wiki/Latency_(engineering)) |
| 3. Build your own [coding agent](https://en.wikipedia.org/wiki/AI_coding_agent) | Agentic engineering, [harnesses](https://en.wikipedia.org/wiki/Agent_harness) and verification |

## 1. Incident eval runner

Automate the six cases from Topic 13 using [fixtures](https://en.wikipedia.org/wiki/Test_fixture). Store the baseline and candidate results in a comparison report.

**Acceptance checks**

- [ ] Replay identical fixtures across both versions.
- [ ] Reject an unsupported causal claim even when it names the right team.
- [ ] List per-case regressions, cost and latency separately.

**Stretch** — Repeat trials and compare first-attempt success with consistency across attempts.

## 2. Trace and optimize a RAG service

Instrument retrieval, [reranking](https://en.wikipedia.org/wiki/Learning_to_rank) and generation in the Phase 2 assistant. Compare uncached, cold and warm runs.

**Acceptance checks**

- [ ] Trace IDs connect each answer to its stages.
- [ ] A source update invalidates an outdated result.
- [ ] Report [p95](https://en.wikipedia.org/wiki/Percentile) and cost per solved task with unchanged quality checks.

**Stretch** — Simulate a burst of identical cold requests and measure duplicate retrievals.

## 3. Build your own coding agent

Use a disposable local repository with a small failing timestamp test. Give an agent a bounded edit-and-test loop. Keep an independent evaluator outside the editable area.

**Acceptance checks**

- [ ] Show the original failure and the final passing regression.
- [ ] The agent cannot modify the independent evaluator or publish changes.
- [ ] A task it cannot solve stops within budget and preserves a reviewable [diff](https://en.wikipedia.org/wiki/Diff).

**Stretch** — Try a second bug in a different module with no changes to the agent.

[Phase 4](README.md) · [Roadmap](../index.md)
