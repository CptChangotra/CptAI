# Phase 5 exercises · Independent exploration

## 1. Budget two investigators

A lead has 14 calls and needs two for synthesis checks. Allocate the remainder to two equal workers. One needs eight calls and the other finishes after four. Design a safe redistribution rule.

<details>
<summary>Check your reasoning</summary>

Reserve two and give six to each. Once the second worker releases its two unused slots, the lead can [atomically](https://en.wikipedia.org/wiki/Linearizability) reassign them. Count dispatched calls and avoid double-spending in-flight reservations.

</details>

## 2. Count adapter parameters

A linear layer takes 2,048 inputs and produces 4,096 outputs. Specify the shapes of rank-4 [LoRA](https://en.wikipedia.org/wiki/LoRA_(machine_learning)) factors and count their trainable parameters. Compare with full tuning of that [matrix](https://en.wikipedia.org/wiki/Matrix_(mathematics)).

<details>
<summary>Check your reasoning</summary>

A has shape 4 by 2,048. B is 4,096 by 4. The factors total 8,192 + 16,384 = 24,576 entries, compared with 8,388,608 for the full matrix. This omits biases and other layers.

</details>

## 3. Audit a dataset split

Your data contains 100 real incidents and nine paraphrases of each. You shuffled 1,000 records and held out 100. Explain the [leakage](https://en.wikipedia.org/wiki/Leakage_(machine_learning)) risk. Redesign the split to evaluate transfer to new services.

<details>
<summary>Check your reasoning</summary>

Training and test can contain versions of one incident. Group by service first, holding out entire services and all their incidents and paraphrases. Check label coverage. A grouped split may change the final count.

</details>

## 4. Benchmark two deployments

Runtime A generated 120 [tokens](https://en.wikipedia.org/wiki/Large_language_model#Tokenization) in 3 billion ns and took 9 seconds end to end. Runtime B generated 120 in 4 billion ns and took 6 seconds end to end. Compare decode rates and decide which serves the user faster.

<details>
<summary>Check your reasoning</summary>

A decodes at 40 tokens per second and B at 30. B finishes earlier for these requests. Investigate loading, queueing and prompt processing before choosing. Repeat warm and cold trials.

</details>

[Take the quiz](quiz.md) · [Phase 5](README.md) · [Roadmap](../index.md)
