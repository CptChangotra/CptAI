# Phase 2 exercises · Giving models knowledge

## 1. Break a chunk boundary

Index these sentences separately. Ask “Can a regular student submit on Tuesday?” Return only the best-matching sentence, then return its full section. Record the evidence that changes the answer.

```text
A  Normal submission closes on Monday.
B  Submissions remain open on Tuesday.
C  The extension applies only to students with a registered accommodation.
```

Assume the student has no accommodation.

<details>
<summary>Check your reasoning</summary>

B alone suggests yes. B and C establish the exception, and A supplies the ordinary deadline. Preserve the section or link B to its condition.

</details>

## 2. Separate recall from ranking

Two passages P2 and P7 together answer a question. Your first stage returns P4, P2, P1, P7, P9. A [reranker](https://en.wikipedia.org/wiki/Learning_to_rank) returns P2, P4 as the final context. Compute evidence [recall](https://en.wikipedia.org/wiki/Precision_and_recall) at both stages and decide what to inspect next.

<details>
<summary>Check your reasoning</summary>

The first stage found both required passages, giving 2/2. Final context contains one, giving 1/2. Inspect reranking, truncation and the evidence budget. Increasing first-stage recall cannot exceed 100%.

</details>

## 3. Draw the graph before writing Cypher

Draw `registration → identity → token-store → identity` and `library → token-store`. Each arrow means CALLS. The last two identity occurrences refer to the same service. List distinct dependencies of registration within two hops. Reverse the question and list distinct callers of token-store within two hops, excluding itself. Write one [Cypher](https://en.wikipedia.org/wiki/Cypher_(query_language)) query per direction.

<details>
<summary>Check your reasoning</summary>

Dependencies are identity and token-store. Callers are identity, library and registration. The [cycle](https://en.wikipedia.org/wiki/Cycle_(graph_theory)) can bring token-store back to itself. Use bounded [paths](https://en.wikipedia.org/wiki/Path_(graph_theory)) and explicitly exclude the start when required. Deduplicate IDs while preserving paths for explanations.

</details>

## 4. Isolate generation

Create a search result that lacks C from exercise 1. Ask the same question twice, once using search and once supplying all three sentences. Decide what the two answers can establish.

<details>
<summary>Check your reasoning</summary>

Success only with all three sentences points toward missing context. Failure with all three means you also need to inspect generation, the task wording or your grading rule. One run cannot establish reliability.

</details>

## 5. Fuse two rankings

Keyword search returns A, B, C. Vector search returns C, D, A. Compute [RRF](05-rag/README.md#retrieve-broadly-read-narrowly) points with the constant 60 and give the final order. Then check it with `fuse` in [`mini_rag.py`](../starters/rag/mini_rag.py). What would change if a document had to appear in both lists?

<details>
<summary>Check your reasoning</summary>

A and C both hold positions 1 and 3, so each gets 1/61 + 1/63 = 0.0323 and they tie. B and D each get 1/62 = 0.0161 and tie as well. Decide on a tie-break, such as source ID, so results stay stable between runs.

Requiring both lists would drop B and D. That hurts exactly the queries where one method fails, which is the reason for combining them.

</details>

[Take the quiz](quiz.md) · [Phase 2](README.md) · [Roadmap](../index.md)
