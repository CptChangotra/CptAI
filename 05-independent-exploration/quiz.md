# Phase 5 quiz · Independent exploration

Try these without the notes. Give yourself one point for the decision and one for the explanation. For each missed point, change one assumption and answer again.

1. When are [parallel](https://en.wikipedia.org/wiki/Parallel_computing) functions preferable to [two agents](https://en.wikipedia.org/wiki/Multi-agent_system)?
2. Why might two workers agree and still be wrong?
3. Can you combine [distillation](https://en.wikipedia.org/wiki/Knowledge_distillation) and [LoRA](https://en.wikipedia.org/wiki/LoRA_(machine_learning))?
4. Is a four-bit weight estimate a complete deployment memory budget?
5. What comparison would justify keeping a specialized model?

<details>
<summary>Worked answers · 10 points</summary>

1. When the operations and inputs are already known. The extra decision loops have no identified benefit.
2. They may share a stale source or a mistaken assumption. Check provenance and effective dates.
3. Yes. The teacher provides supervision while the adapter defines the trainable update.
4. No. Include [caches](https://en.wikipedia.org/wiki/Cache_(computing)), [buffers](https://en.wikipedia.org/wiki/Data_buffer), metadata, runtime overhead and [concurrent](https://en.wikipedia.org/wiki/Concurrent_computing) work.
5. A held-out improvement on the intended tasks under comparable budgets, with acceptable quality on regressions and critical cases.

</details>

[Choose a challenge](challenges.md) · [Phase 5](README.md) · [Roadmap](../index.md)
