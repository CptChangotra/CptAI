# Phase 2 quiz · Giving models knowledge

Try these without the notes. Give yourself one point for the decision and one for the explanation. For each missed point, change one assumption and answer again.

1. Why can a larger chunk hurt [retrieval](https://en.wikipedia.org/wiki/Information_retrieval) even if it includes the answer?
2. A policy changed overnight. What has to happen to its old chunks?
3. Can a cross-encoder find a passage absent from its candidate list?
4. Two valid [paths](https://en.wikipedia.org/wiki/Path_(graph_theory)) reach the same changed service. How many distinct services changed?
5. What evidence would justify a [graph](https://en.wikipedia.org/wiki/Graph_(discrete_mathematics)) instead of simple [vector search](https://en.wikipedia.org/wiki/Nearest_neighbor_search)?

<details>
<summary>Worked answers · 10 points</summary>

1. Unrelated material dilutes the useful signal and consumes prompt space. Compare on your actual queries.
2. Update or invalidate old index entries and relevant [caches](https://en.wikipedia.org/wiki/Cache_(computing)). Preserve version metadata for historical questions.
3. No. It scores supplied pairs. Broaden retrieval or fetch related passages.
4. One. Paths count supporting routes. Deduplicate by stable service ID for impact counts.
5. A recurring question needs [joins](https://en.wikipedia.org/wiki/Join_(SQL)) or bounded paths across facts that similarity alone misses. Compare against a simpler retrieval baseline.

</details>

[Choose a challenge](challenges.md) · [Phase 2](README.md) · [Roadmap](../index.md)
