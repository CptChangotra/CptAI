# Phase 1 quiz · Understanding LLMs

Try these without the notes. Give yourself one point for the decision and one for the explanation. For each missed point, change one assumption and answer again.

1. Why can a new conversation forget a correction from the last conversation?
2. A provider returns 200 with a truncated tool argument. Should the tool run?
3. A [tool call](https://en.wikipedia.org/wiki/Large_language_model#Tool_use) requests an unknown function. What should the dispatcher do?
4. A near-identical service ID outranks the requested ID in [semantic search](https://en.wikipedia.org/wiki/Semantic_search). What would you change first?
5. Why does a lower [temperature](https://en.wikipedia.org/wiki/Softmax_function#Definition) fail to repair a missing catalog record?

<details>
<summary>Worked answers · 10 points</summary>

1. Ordinary [inference](https://en.wikipedia.org/wiki/Large_language_model#Inference) uses the provided context. A new request must include or retrieve the correction.
2. No. Transport success cannot establish complete, validated arguments.
3. Refuse dispatch and surface a structured error. Only registered, permitted operations may execute.
4. Use an exact lookup or filter for the identifier. Semantic proximity cannot guarantee identity.
5. It changes how sharply generation favors likely continuations. It supplies no new evidence.

</details>

[Choose a challenge](challenges.md) · [Phase 1](README.md) · [Roadmap](../index.md)
