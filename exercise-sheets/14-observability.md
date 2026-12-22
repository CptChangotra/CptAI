# Sheet 14 · Observability and debugging

AI Engineering · exercise sheet 14 · 20 points

**Name:**

**Date:**

Read Lesson 14 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 14.”*

## Problem 1 · Which signal? · 4 points

Choose *metric*, *log* or *trace*, and give a reason.

- (a) How many requests failed today, in percent?
- (b) Why did this one request take 12 seconds?
- (c) What was the exact error message at 10:02?
- (d) Did the model get the search result before it answered?

**Your answer:**

## Problem 2 · Find the slow path · 6 points

Planning takes 0.5 s. Then A (2 s) and B (3 s) start at the same time. C needs the result of A and takes 2 s. Generation needs B and C and takes 1.5 s.

- (a) How long does the whole request take? **(2 points)**
- (b) Which steps decide the total time? **(1 point)**
- (c) B becomes twice as fast. How much time do you save? **(1 point)**
- (d) A becomes twice as fast instead. How much time do you save? **(2 points)**

**Your answer:**

## Problem 3 · Find the first difference · 5 points

| Step | Good run | Bad run |
| --- | --- | --- |
| Question | Who owns token-store? | Who owns token-store? |
| Service ID sent | `token-store` | `token_store` |
| Rows found | 1 | 0 |
| Answer | Platform | No owner exists |

- (a) Which step shows the first difference? **(1 point)**
- (b) Which part of the system do you look at? **(1 point)**
- (c) The final answer has a second fault. Which one? **(1 point)**
- (d) Suggest a fix and a regression test. **(2 points)**

**Your answer:**

## Problem 4 · Code: write spans · 5 points

Write a context manager or function `span(name)` that writes one JSON line for each operation, with a run ID, its own ID, the ID of its parent, the duration and a status. Use it for one request with two nested steps, one of which fails. Hand in the code and the lines.

**Your answer:**
