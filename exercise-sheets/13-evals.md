# Sheet 13 · Evals and regression tests

AI Engineering · exercise sheet 13 · 20 points

**Name:**

**Date:**

Read Lesson 13 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 13.”*

## Problem 1 · Choose a grader · 4 points

Choose *code*, *model as a judge* or *people*. Take the cheapest one you can trust, and give a reason.

- (a) The answer contains the correct ticket ID.
- (b) The answer is polite.
- (c) The output is valid JSON.
- (d) A new kind of medical question for which no grading rules exist yet.

**Your answer:**

## Problem 2 · How sure are you? · 6 points

- (a) A system succeeds with probability 0.9, independently on every attempt. Compute pass@3 and pass^3. **(2 points)**
- (b) It passes 45 of 50 runs. Estimate the range around 90 % with $\pm 1.96\sqrt{p(1-p)/n}$. **(2 points)**
- (c) A new version passes 47 of 50. A colleague wants to ship it because it is better. What do you say, and what do you check next? **(2 points)**

**Your answer:**

## Problem 3 · Grade the judge · 5 points

People labeled 100 answers: 80 good and 20 bad. A model judge passes 78 of the good answers and 12 of the bad ones.

- (a) How often does the judge agree with the people overall? **(1 point)**
- (b) How often does it agree on the good answers, and how often on the bad ones? **(2 points)**
- (c) Would you use it to block bad releases? Give a reason. **(2 points)**

**Your answer:**

## Problem 4 · Code: catch a boundary bug · 5 points

Add a deployment at exactly 09:30:00 to `starters/evals/mini_eval.py` and update the key. Then add a system that wrongly leaves out the start of the window. Show the output in which your suite catches it. Which expected values changed, and why?

**Your answer:**
