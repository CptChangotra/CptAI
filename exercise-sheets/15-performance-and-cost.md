# Sheet 15 · Caching, latency and cost

AI Engineering · exercise sheet 15 · 20 points

**Name:**

**Date:**

Read Lesson 15 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 15.”*

## Problem 1 · May you reuse it? · 4 points

Decide whether the stored work may be reused, and give a reason.

- (a) A stored answer, when another user asks the same question.
- (b) The processed beginning of a prompt, when only the last question is new.
- (c) The embedding of a chunk that did not change, with the same embedding model.
- (d) A stored answer about an owner, after the catalog was updated.

**Your answer:**

## Problem 2 · Work out the price · 6 points

Input costs 3 euros and output 15 euros per million tokens. An agent runs 4 turns. The first input has 3,000 tokens, and each turn adds 1,000. Every reply has 200 tokens.

- (a) How many input tokens are billed in total? **(2 points)**
- (b) What does the run cost? **(2 points)**
- (c) The repeated beginning of each input now costs one tenth. The first input is all new. What does the run cost? **(2 points)**

**Your answer:**

## Problem 3 · The cheap model · 5 points

Model A costs 0.02 euros per attempt and solves 70 % of the tasks. Model B costs 0.05 euros and solves 95 %. Every task is tried once.

- (a) Compute the cost per solved task for both. **(2 points)**
- (b) A person has to solve every failed task, which costs 0.50 euros. Compute the expected cost per task for both. **(2 points)**
- (c) Which model do you choose now? **(1 point)**

**Your answer:**

## Problem 4 · Code: simulate an agent run · 5 points

Write a function that computes the cost of a run with $n$ turns, with and without reuse of the repeated beginning. Use the numbers from Problem 2. Print a table for 5, 10 and 20 turns and describe what you see in two sentences.

**Your answer:**
