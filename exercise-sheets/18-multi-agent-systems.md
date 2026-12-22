# Sheet 18 · Multi-agent architectures

AI Engineering · exercise sheet 18 · 20 points

**Name:**

**Date:**

Read Lesson 18 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 18.”*

## Problem 1 · One, many or none? · 4 points

Choose *function calls in parallel*, *one agent* or *several agents*, and give a reason.

- (a) Read three known records.
- (b) Investigate one failure step by step.
- (c) Compare twelve competitors, each with its own web research.
- (d) Change one function that three others depend on.

**Your answer:**

## Problem 2 · Time and budget · 6 points

A lead agent plans for 2 s. Three workers need 5, 8 and 6 s. Combining takes 3 s.

- (a) How long does it take one after another, and how long fully in parallel? **(2 points)**
- (b) Only two workers can run at once. They start in the order given. How long does it take? **(2 points)**
- (c) There are 20 tool calls. The lead keeps 4, and the workers get equal whole numbers. How many does each get, and what do you do with the rest? **(2 points)**

**Your answer:**

## Problem 3 · Workers disagree · 5 points

Who owned the service at 11:00?

| Worker | Says | Source |
| --- | --- | --- |
| 1 | Team X | S1, seen at 12:00 |
| 2 | Team Y | S2, valid from 08:00 to 11:30 |
| 3 | Team X | S1, seen at 12:00 |

- (a) What is the answer, and why? **(2 points)**
- (b) How many independent sources are there? **(1 point)**
- (c) Why is a majority vote wrong here? **(1 point)**
- (d) What would the answer be if S2 had ended at 10:30? **(1 point)**

**Your answer:**

## Problem 4 · Code: combine findings · 5 points

Write `merge(findings, at)`. Every finding has an owner, a source, a start and an end. Return the owner at this time, or clearly say that there is a gap or a conflict. Test the three outcomes and a case in which two workers report the same source.

**Your answer:**
