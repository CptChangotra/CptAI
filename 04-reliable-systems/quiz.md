# Phase 4 quiz · Engineering reliable systems

Try these without the notes. Give yourself one point for the decision and one for the explanation. For each missed point, change one assumption and answer again.

1. Why hold some examples outside development?
2. What is wrong with measuring pass@3 if a user sees a single unverified answer?
3. Which metric reveals a slow minority hidden by an average?
4. Why can a valid [cache hit](https://en.wikipedia.org/wiki/Cache_(computing)) become a data disclosure?
5. What should you verify before accepting an agent-written [regression test](https://en.wikipedia.org/wiki/Regression_testing)?

<details>
<summary>Worked answers · 10 points</summary>

1. Repeated tuning can fit the examples. Unseen cases provide a better check on generalization.
2. It rewards one success among three even when the product has no way to select it. Measure the actual single-attempt experience.
3. A high [percentile](https://en.wikipedia.org/wiki/Percentile) such as p95 exposes tail [latency](https://en.wikipedia.org/wiki/Latency_(engineering)). Check failures and [timeouts](https://en.wikipedia.org/wiki/Timeout_(computing)) alongside it.
4. A matching query may be issued under a different or revoked permission scope. Revalidate access and isolate cache entries.
5. It should fail for the intended reason on the defective version and pass on the fix, using an independent expected outcome.

</details>

[Choose a challenge](challenges.md) · [Phase 4](README.md) · [Roadmap](../index.md)
