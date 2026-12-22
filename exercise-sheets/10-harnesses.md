# Sheet 10 · Harnesses

AI Engineering · exercise sheet 10 · 20 points

**Name:**

**Date:**

Read Lesson 10 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 10.”*

## Problem 1 · Prompt or code? · 4 points

Where do you put each rule, and why?

- (a) Answer in a formal tone.
- (b) Use at most three tool calls.
- (c) Read files only in this folder.
- (d) Explain the recommendation in two sentences.

**Your answer:**

## Problem 2 · Keep the budget · 6 points

A run may use 3 tool calls and 20 seconds. The calls run one after another. Ignore the time for the model. Call 1 succeeds after 6 seconds. Call 2 is stopped after 8 seconds without a result. The model now proposes call 3, which normally takes 9 seconds.

- (a) How much time is used, and how many calls are left? **(2 points)**
- (b) May call 3 start? Which timeout should it get, and what will probably happen? **(2 points)**
- (c) Call 3 returns nothing. What may the final answer say, and what must it not say? **(2 points)**

**Your answer:**

## Problem 3 · Two calls, one slot · 5 points

Two requests arrive at the same time. One slot is left.

```
if slots > 0:
    slots = slots - 1
    run_tool()
```

- (a) Write down an order of steps in which both requests run the tool. **(3 points)**
- (b) Fix it. **(2 points)**

**Your answer:**

## Problem 4 · Code: a guarded call · 5 points

Write `guarded_call(name, args, tools, budget)`. It checks the tool name, reserves a slot, runs the tool and always returns a dictionary with a status. Test an unknown tool, an empty budget, a tool that raises an error, and a success.

**Your answer:**
