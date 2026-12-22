# Sheet 16 · Best practices for building agents

AI Engineering · exercise sheet 16 · 20 points

**Name:**

**Date:**

Read Lesson 16 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 16.”*

## Problem 1 · The smallest design · 4 points

Choose the smallest design that can work: *no model*, *one model call*, *workflow* or *agent*. Use each one once and give a reason.

- (a) Find the owner of a service by its ID.
- (b) Summarize one ticket.
- (c) Translate a text, then check it against a fixed word list.
- (d) Investigate an unknown failure that may involve several systems.

**Your answer:**

## Problem 2 · Two clocks · 6 points

An incident began at 14:00. Relevant are deployments in the 30 minutes before it, with 13:30 included and 14:00 not included. There were deployments at 13:25, 13:30, 13:58, 14:00 and 14:20.

- (a) Which deployments are relevant? **(2 points)**
- (b) At 14:30 a tool searches “the last 30 minutes” with the same rule for the limits. What does it find? **(2 points)**
- (c) Somebody changes it to “the last 60 minutes”. What does it find at 14:30, and why is this not a fix? **(2 points)**

**Your answer:**

## Problem 3 · Make a diagnosis · 5 points

What do you look at first in each case?

- (a) The agent runs the same lookup again and again. **(1 point)**
- (b) The tool found the right record, but the answer ignores it. **(1 point)**
- (c) The agent reports success, but nothing was changed. **(1 point)**

Then choose one case and describe a small fix and how you would test it. **(2 points)**

**Your answer:**

## Problem 4 · Plan a release · 5 points

You replace the model of a working assistant with a cheaper one. Write a release plan of at most one page.

**Your answer:**
