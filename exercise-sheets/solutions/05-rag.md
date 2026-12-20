# Sheet 05 · RAG, chunking and reranking · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Find the stage · 4 points

1 point each, with a reason.
- (a) Parsing.
- (b) Retrieval, or ranking within it. A reranker helps only if it receives position 40.
- (c) Generation.
- (d) Indexing. The old chunk was never removed or marked as replaced.

## Problem 2 · Score and merge · 6 points

- (a) 1/2, 1, 2/5, 1/2. 1 point each.
- (b) P1 gets 1/62 + 1/63 = 0.03200. P4 gets 1/64 + 1/61 = 0.03202. P4 is first by a very small margin. 1 point for the method, 1 for the result. Do not accept “equal” from rounding too early.

## Problem 3 · Split a document · 5 points

- (a) For example “Can I return an e-book after 3 days?”. With sentence 1 alone, the answer is yes without any condition. With sentence 2 alone, it is no. 1 point for the question, 1 for the wrong answer.
- (b) Keep the three sentences together, or search single sentences and then fetch the whole section. 2 points if every exception stays with its rule, 1 for a vague idea.
- (c) More tokens in the prompt, or less precise search. 1 point.

## Problem 4 · Code: measure retrieval · 5 points

- 1 point. Correct recall function.
- 1 point. Three questions with needed IDs written by the learner.
- 2 points. A table with both values for each question. It must come from a run, not from guessing.
- 1 point. A correct explanation of one row, based on the retrieved IDs.
