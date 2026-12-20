# Phase 2 challenges · Giving models knowledge

| Project | What you’ll learn |
| --- | --- |
| 1. Chat with your university notes | [RAG](https://en.wikipedia.org/wiki/Retrieval-augmented_generation), citations and missing evidence |
| 2. University [knowledge graph](https://en.wikipedia.org/wiki/Knowledge_graph) | [Neo4j](https://en.wikipedia.org/wiki/Neo4j), dependency [traversal](https://en.wikipedia.org/wiki/Graph_traversal) and [provenance](https://en.wikipedia.org/wiki/Data_provenance) |
| 3. Hybrid incident search | Keyword search, [semantic ranking](https://en.wikipedia.org/wiki/Semantic_search) and graph expansion |

## 1. Chat with your university notes

Index one course chapter with section IDs. Prepare five answerable questions and two questions whose answers are absent.

**First step** — Paste the whole chapter into one prompt and ask all seven questions. This is the baseline your retrieval has to match.

**Acceptance checks**

- [ ] Each answer points to a verifiable passage.
- [ ] Both unsupported questions produce explicit evidence gaps.
- [ ] Log retrieved IDs separately from the answer and explain a failure.

**Stretch** — Compare fixed-size chunks with heading-based sections on the same questions.

## 2. University knowledge graph

Build a fictional course catalog with prerequisites, modules and offerings. Answer “What blocks enrollment in Advanced AI?” for two student records.

**First step** — Draw ten courses and their prerequisites on paper and answer the question by hand for both students.

**Acceptance checks**

- [ ] A two-hop prerequisite appears with its path.
- [ ] A shared prerequisite is counted once.
- [ ] An unavailable course and an unknown prerequisite are distinguished.

**Stretch** — Introduce a [cycle](https://en.wikipedia.org/wiki/Cycle_(graph_theory)) and report the inconsistent catalog entries without infinite traversal.

## 3. Hybrid incident search

Combine an incident ID lookup, paraphrase search and service graph. Compare the three on a frozen set of incidents.

**First step** — Write five incidents and, for each, the record IDs a good answer needs. Extend [`mini_rag.py`](../starters/rag/mini_rag.py) from there.

**Acceptance checks**

- [ ] An exact ID resolves to the intended record.
- [ ] A paraphrase retrieves a useful record with different wording.
- [ ] An unrelated but more recent deployment cannot displace the supported path.

**Stretch** — Measure the effect of deleting one edge on evidence [recall](https://en.wikipedia.org/wiki/Precision_and_recall).

[Phase 2](README.md) · [Roadmap](../index.md)
