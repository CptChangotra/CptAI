# Phase 1 challenges · Understanding LLMs

| Project | What you’ll learn |
| --- | --- |
| 1. [CLI](https://en.wikipedia.org/wiki/Command-line_interface) assistant | [API](https://en.wikipedia.org/wiki/API) calls, typed responses and tool dispatch |
| 2. Prompt comparison tool | [Prompt design](https://en.wikipedia.org/wiki/Prompt_engineering) and [controlled experiments](https://en.wikipedia.org/wiki/Scientific_control) |
| 3. Search your lecture notes | [Embeddings](https://en.wikipedia.org/wiki/Embedding_(machine_learning)) and retrieval baselines |

## 1. CLI assistant

Build a command-line assistant that answers ownership questions from a three-service catalog. Start with a scripted response adapter, then connect a model if available.

**First step** — Hard-code the catalog as a dictionary and write a fake model function that returns a fixed reply. Make the unknown-service test pass before connecting anything real.

**Acceptance checks**

- [ ] A known service returns the owner and record ID.
- [ ] An unknown service returns unknown without inventing a team.
- [ ] Malformed output and a [timeout](https://en.wikipedia.org/wiki/Timeout_(computing)) are distinguishable. An unknown tool triggers zero calls.

**Stretch** — Add [streaming](https://en.wikipedia.org/wiki/Streaming_data) and cancel a response halfway through a tool request. Prove no partial action ran.

## 2. Prompt comparison tool

Collect ten short issue reports including two ambiguous ones. Compare a vague [classification](https://en.wikipedia.org/wiki/Statistical_classification) prompt with a version defining each category.

**First step** — Write the ten reports and their labels in a file. Do this before writing either prompt.

**Acceptance checks**

- [ ] Freeze expected labels before generating predictions.
- [ ] Run both prompts on identical inputs and preserve individual outputs.
- [ ] Report at least one failure or explain how you tried to elicit one.

**Stretch** — Add a near-miss example and evaluate on new reports.

## 3. Search your lecture notes

Index twenty short passages from one course or a fictional guide. Prepare exact-term, paraphrase and identifier queries.

**First step** — Write five queries and note which passage should win for each. Then build keyword search alone as your baseline.

**Acceptance checks**

- [ ] Store the source ID for each result.
- [ ] Compare lexical and [cosine](https://en.wikipedia.org/wiki/Cosine_similarity) search using the same top three cutoff.
- [ ] Explain one query where their rankings differ.

**Stretch** — Repeat with a second embedding model and a separate index.

[Phase 1](README.md) · [Roadmap](../index.md)
