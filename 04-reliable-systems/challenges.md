# Phase 4 challenges · Engineering reliable systems

| Project | What you’ll learn |
| --- | --- |
| 1. Incident eval runner | Regression suites, traces and grading |
| 2. Trace and optimize a RAG service | Instrumentation, caching and latency |
| 3. Build your own coding agent | Agentic engineering, harnesses and verification |

## 1. Incident eval runner

Automate the six cases from Topic 13 using fixtures. Store the baseline and candidate results in a comparison report.

**Acceptance checks**

- [ ] Replay identical fixtures across both versions.
- [ ] Reject an unsupported causal claim even when it names the right team.
- [ ] List per-case regressions, cost and latency separately.

**Stretch** — Repeat trials and compare first-attempt success with consistency across attempts.

## 2. Trace and optimize a RAG service

Instrument retrieval, reranking and generation in the Phase 2 assistant. Compare uncached, cold and warm runs.

**Acceptance checks**

- [ ] Trace IDs connect each answer to its stages.
- [ ] A source update invalidates an outdated result.
- [ ] Report p95 and cost per solved task with unchanged quality checks.

**Stretch** — Simulate a burst of identical cold requests and measure duplicate retrievals.

## 3. Build your own coding agent

Use a disposable local repository with a small failing timestamp test. Give an agent a bounded edit-and-test loop. Keep an independent evaluator outside the editable area.

**Acceptance checks**

- [ ] Show the original failure and the final passing regression.
- [ ] The agent cannot modify the independent evaluator or publish changes.
- [ ] A task it cannot solve stops within budget and preserves a reviewable diff.

**Stretch** — Try a second bug in a different module with no changes to the agent.

[Phase 4](README.md) · [Roadmap](../index.md)
