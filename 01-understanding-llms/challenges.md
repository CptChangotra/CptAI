# Phase 1 challenges · Understanding LLMs

| Project | What you’ll learn |
| --- | --- |
| 1. CLI assistant | API calls, typed responses and tool dispatch |
| 2. Prompt comparison tool | Prompt design and controlled experiments |
| 3. Search your lecture notes | Embeddings and retrieval baselines |

## 1. CLI assistant

Build a command-line assistant that answers ownership questions from a three-service catalog. Start with a scripted response adapter, then connect a model if available.

**Acceptance checks**

- [ ] A known service returns the owner and record ID.
- [ ] An unknown service returns unknown without inventing a team.
- [ ] Malformed output and a timeout are distinguishable. An unknown tool triggers zero calls.

**Stretch** — Add streaming and cancel a response halfway through a tool request. Prove no partial action ran.

## 2. Prompt comparison tool

Collect ten short issue reports including two ambiguous ones. Compare a vague classification prompt with a version defining each category.

**Acceptance checks**

- [ ] Freeze expected labels before generating predictions.
- [ ] Run both prompts on identical inputs and preserve individual outputs.
- [ ] Report at least one failure or explain how you tried to elicit one.

**Stretch** — Add a near-miss example and evaluate on new reports.

## 3. Search your lecture notes

Index twenty short passages from one course or a fictional guide. Prepare exact-term, paraphrase and identifier queries.

**Acceptance checks**

- [ ] Store the source ID for each result.
- [ ] Compare lexical and cosine search using the same top three cutoff.
- [ ] Explain one query where their rankings differ.

**Stretch** — Repeat with a second embedding model and a separate index.

[Phase 1](README.md) · [Roadmap](../index.md)
