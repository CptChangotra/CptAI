# Phase 2 challenges · Giving models knowledge

| Project | What you’ll learn |
| --- | --- |
| 1. Chat with your university notes | RAG, citations and missing evidence |
| 2. University knowledge graph | Neo4j, dependency traversal and provenance |
| 3. Hybrid incident search | Keyword search, semantic ranking and graph expansion |

## 1. Chat with your university notes

Index one course chapter with section IDs. Prepare five answerable questions and two questions whose answers are absent.

**Acceptance checks**

- [ ] Each answer points to a verifiable passage.
- [ ] Both unsupported questions produce explicit evidence gaps.
- [ ] Log retrieved IDs separately from the answer and explain a failure.

**Stretch** — Compare fixed-size chunks with heading-based sections on the same questions.

## 2. University knowledge graph

Build a fictional course catalog with prerequisites, modules and offerings. Answer “What blocks enrollment in Advanced AI?” for two student records.

**Acceptance checks**

- [ ] A two-hop prerequisite appears with its path.
- [ ] A shared prerequisite is counted once.
- [ ] An unavailable course and an unknown prerequisite are distinguished.

**Stretch** — Introduce a cycle and report the inconsistent catalog entries without infinite traversal.

## 3. Hybrid incident search

Combine an incident ID lookup, paraphrase search and service graph. Compare the three on a frozen set of incidents.

**Acceptance checks**

- [ ] An exact ID resolves to the intended record.
- [ ] A paraphrase retrieves a useful record with different wording.
- [ ] An unrelated but more recent deployment cannot displace the supported path.

**Stretch** — Measure the effect of deleting one edge on evidence recall.

[Phase 2](README.md) · [Roadmap](../index.md)
