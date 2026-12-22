# Sheet 17 · Agentic engineering

AI Engineering · exercise sheet 17 · 20 points

**Name:**

**Date:**

Read Lesson 17 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 17.”*

## Problem 1 · Is it evidence? · 4 points

A coding agent says it fixed a bug. Is each of these good evidence? Give a reason.

- (a) The agent writes “all tests pass”.
- (b) A test that you wrote fails on the old code and passes on the new code.
- (c) A new test computes the expected value with the function it is testing.
- (d) For a repaired PDF export: the PDF file exists.

**Your answer:**

## Problem 2 · Write the task · 6 points

The CSV export of a shop leaves out the last order. Write the task for a coding agent, in at most 150 words.

**Your answer:**

## Problem 3 · Review the change · 5 points

An agent wrote this function and this test. Monday is 0 and Sunday is 6. 11 October 2026 is a Sunday.

```
def is_weekend(day):
    return day.weekday() > 5

assert is_weekend(date(2026, 10, 11))
```

- (a) What is wrong with the function? **(2 points)**
- (b) Why does the test not notice it? **(1 point)**
- (c) Write tests that would. **(2 points)**

**Your answer:**

## Problem 4 · Practice: fix a bug with an agent · 5 points

Take a small project or write one with a bug in it. Let a coding agent fix the bug. If you have no agent, do it yourself with the same steps. Hand in the task, the failing test, the passing test, the change and one thing you did not check.

**Your answer:**
