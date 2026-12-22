# Sheet 09 · Memory and state management

AI Engineering · exercise sheet 09 · 20 points

**Name:**

**Date:**

Read Lesson 09 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 09.”*

## Problem 1 · Where does it belong? · 4 points

Choose *model context*, *run state*, *long-term memory* or *look it up live*. Use each one once and give a reason.

- (a) The user prefers answers in German.
- (b) This run has two tool calls left.
- (c) Who is on call right now?
- (d) The log lines needed for the next decision.

**Your answer:**

## Problem 2 · Recover from a crash · 6 points

A worker creates a ticket with the key `op-9`. It saves “pending”, sends the request and then saves “done”. The service returns the existing ticket if it sees the same key again. The worker can crash

- (a) after saving “pending” and before sending,
- (b) after sending and before saving “done”,
- (c) after saving “done”.

For each case, say what may have happened at the service and what the worker should do after the restart.

**Your answer:**

## Problem 3 · Shorten the history · 5 points

An agent must shorten its history. It contains:

```
1  Goal: find out which team to contact about the outage
2  User: "Do not contact anyone yet."
3  D42 changed token-store at 09:52 UTC
4  The catalog lookup failed twice
5  400 lines of logs, stored in run-88.log
```

Write a summary of at most 60 words that lets the agent continue without repeating work or breaking a rule.

**Your answer:**

## Problem 4 · Code: one ticket only · 5 points

Write a fake ticket service that remembers keys, and a worker that can be stopped at the three points from Problem 2. Test that restarting the worker always ends with exactly one ticket.

**Your answer:**
