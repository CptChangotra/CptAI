# Phase 3 quiz · Giving models capabilities

Try these without the notes. Give yourself one point for the decision and one for the explanation. For each missed point, change one assumption and answer again.

1. Is a [client](https://en.wikipedia.org/wiki/Client-server_model) required to use an [LLM](https://en.wikipedia.org/wiki/Large_language_model) to call an [MCP](https://en.wikipedia.org/wiki/Model_Context_Protocol) tool?
2. If a model proposes a forbidden action and the host rejects it, which component succeeded?
3. A finished tool result is in the [trace](https://en.wikipedia.org/wiki/Observability_(software)#Traces) but the model repeats the request. What do you inspect?
4. Is a stored user preference a current [authorization](https://en.wikipedia.org/wiki/Authorization) grant?
5. A skill works explicitly but never automatically. Which part do you test first?

<details>
<summary>Worked answers · 10 points</summary>

1. No. A program can select and invoke the tool directly.
2. The enforcement boundary succeeded. Measure the bad proposal separately from any executed effect.
3. Inspect the input assembled for the next turn. Logging a result does not put it back in context.
4. No. A remembered preference can guide presentation. Access and action scope require current checks.
5. Check discovery eligibility and the visible description with both matching and unrelated prompts.

</details>

[Choose a challenge](challenges.md) · [Phase 3](README.md) · [Roadmap](../index.md)
