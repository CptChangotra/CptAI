# Phase 4 exercises · Engineering reliable systems

## 1. Challenge the grader

A grader accepts any answer containing “D42” and “Platform”. Write a wrong answer that passes and a valid paraphrase that a stricter exact-match grader would reject. Replace both graders with two mechanical checks and a judgment criterion.

<details>
<summary>Check your reasoning</summary>

“Platform definitely caused it with D42” passes the keyword test despite unsupported causation. Check owner and change against the fixture, then judge whether the response supports the proposed link and appropriately expresses uncertainty.

</details>

## 2. Find the critical path

Planning takes 300 ms. Two reads A and B run [concurrently](https://en.wikipedia.org/wiki/Concurrent_computing) for 800 and 1,200 ms. A [reranker](https://en.wikipedia.org/wiki/Learning_to_rank) needs A only and takes 700 ms immediately after A finishes. Generation needs both the reranker and B and takes 500 ms. Draw the spans. What if B becomes twice as fast?

<details>
<summary>Check your reasoning</summary>

A plus reranking takes 1,500 ms while B takes 1,200. Total time is 300 + 1,500 + 500 = 2,300 ms. Speeding B alone does not shorten that path.

</details>

## 3. Compare costs honestly

System A costs €0.04 per attempt. It solves 80 of 100 tasks on the first attempt and 10 more on one retry of each remaining task. System B costs €0.05 per attempt and solves 95 of 100 with no retries. Compute each cost per solved task.

<details>
<summary>Check your reasoning</summary>

A makes 120 attempts, spends €4.80 and solves 90, about €0.0533 per success. B spends €5 and solves 95, about €0.0526 per success. B costs more in total but slightly less per solved task.

</details>

## 4. Reject a misleading patch

An [agent](https://en.wikipedia.org/wiki/AI_agent) changes a historical lookup to use “now minus 60 minutes” and passes the 10:45 replay for a 10:00 incident with D42 at 09:52. Supply two independent counterexamples and a [regression test](https://en.wikipedia.org/wiki/Regression_testing) for the live dashboard.

<details>
<summary>Check your reasoning</summary>

A valid 09:31 deployment is wrongly excluded. A 10:20 deployment is wrongly included. Move the current clock forward one day and verify the historical window stays fixed while the dashboard window advances.

</details>

## 5. Decide whether 85% beats 80%

Your old prompt passes 16 of 20 cases and the new one passes 17 of 20. A colleague wants to ship it. Then you compare case by case and find that the new prompt fixed four cases and broke three. What do you conclude, and what do you do next?

<details>
<summary>Check your reasoning</summary>

Seven of 20 cases changed and the split of four to three is what coin flips would produce. There is no evidence of an improvement. Read the three broken cases first. If one breaks a rule that must always hold, the change is blocked whatever the average says. Otherwise repeat the trials to see which changes are stable, and add cases of the kind that moved.

</details>

[Take the quiz](quiz.md) · [Phase 4](README.md) · [Roadmap](../index.md)
