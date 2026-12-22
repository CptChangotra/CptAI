# Sheet 05 · RAG, chunking and reranking

AI Engineering · exercise sheet 05 · 20 points

**Name:**

**Date:**

Read Lesson 05 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 05.”*

## Problem 1 · Find the stage · 4 points

A RAG system has these stages: parsing, indexing, retrieval, generation. Name the first stage that failed, and say how you know.

- (a) The stored text of a table has no column names.
- (b) The right passage is at position 40. The system uses the first 10.
- (c) The right passage was in the prompt, but the answer says the opposite.
- (d) The answer quotes a policy that was replaced last month.

**Your answer:**

## Problem 2 · Score and merge · 6 points

A question needs the passages P1 and P4. The system returns P3, P1, P7, P4, P9 in this order.

- (a) Compute recall@3, recall@5, precision@5 and the reciprocal rank. **(4 points)**
- (b) In word search, P1 is at position 2 and P4 at position 4. In vector search, P1 is at position 3 and P4 at position 1. Merge with RRF and the constant 60. Which one comes first? **(2 points)**

**Your answer:**

## Problem 3 · Split a document · 5 points

A policy says:

```
Refunds are possible within 14 days.
This does not apply to digital goods.
Digital goods can be returned if the file was never opened.
```

- (a) Every sentence is its own chunk. Write a question that gets a wrong answer if only one chunk is found, and say what the wrong answer would be. **(2 points)**
- (b) Suggest a better way to split or fetch this text. **(2 points)**
- (c) What does your solution cost? **(1 point)**

**Your answer:**

## Problem 4 · Code: measure retrieval · 5 points

Extend `starters/rag/mini_rag.py`. Write `recall_at_k` and three questions, each with the chunk IDs it needs. Print a table with the recall before and after the section is expanded. Explain one row in a sentence.

**Your answer:**
