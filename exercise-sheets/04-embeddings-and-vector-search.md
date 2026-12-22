# Sheet 04 · Embeddings and vector search

AI Engineering · exercise sheet 04 · 20 points

**Name:**

**Date:**

Read Lesson 04 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 04.”*

## Problem 1 · Pick the search · 4 points

Choose *word search*, *vector search*, *both* or *neither*, and give a reason.

- (a) “error E-4012”
- (b) “I can't log in”, where the documents say “authentication fails”
- (c) “E-4012 after changing my password”
- (d) “contracts signed after 1 March”

**Your answer:**

## Problem 2 · Search by hand · 6 points

The query vector is $q=(3,4)$. The documents are $A=(4,3)$, $B=(6,8)$ and $C=(30,0)$.

- (a) Compute the three dot products. **(2 points)**
- (b) Compute the three cosine similarities. **(3 points)**
- (c) Rank the documents by both measures. Why do the rankings differ? **(1 point)**

**Your answer:**

## Problem 3 · Estimate the size · 5 points

You have 2 million text chunks. Each embedding has 1,024 numbers of 4 bytes.

- (a) How much memory do the vectors need? **(2 points)**
- (b) How many multiplications does one exact search take? **(1 point)**
- (c) Name one way to save time or memory, and say what you may lose. **(2 points)**

**Your answer:**

## Problem 4 · Code: exact search · 5 points

Write `top_k(query, documents, k)` using cosine similarity. Documents are a dictionary from ID to vector. Reject zero vectors. Hand in the code and three tests: the numbers from Problem 2, a zero vector, and proof that multiplying a document by 10 does not change the ranking.

**Your answer:**
