# Sheet 08 · Agents and the agentic loop

AI Engineering · exercise sheet 08 · 20 points

**Name:**

**Date:**

Read Lesson 08 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 08.”*

## Problem 1 · Workflow or agent? · 4 points

Decide and give a reason.

- (a) A program always translates a text and then summarizes it.
- (b) One model call sorts a request into three groups. Each group has its own fixed prompt.
- (c) A model chooses between searching, reading and finishing until it has an answer.
- (d) Code repeats a failed call up to three times.

**Your answer:**

## Problem 2 · Trace the loop · 6 points

Use the loop from the lesson with 4 turns and 2 tool calls allowed. On turn 1 the model asks for one tool, which times out. On turn 2 it asks for two tools in the same reply. On turn 3 it answers.

- (a) For each requested tool, say whether it is executed or rejected, and give `calls_used` afterwards. **(3 points)**
- (b) How many messages are in the list at the end? The list starts with one system and one user message. **(2 points)**
- (c) Why does the loop also add the rejected result to the messages? **(1 point)**

**Your answer:**

## Problem 3 · Improve a tool · 5 points

A model keeps using this tool wrongly.

```
search(text, n, flag)    "Searches stuff."
Returns up to 3,000 lines. On failure it returns "Error".
```

Rewrite the name, the parameters, the description, the result and the error message.

**Your answer:**

## Problem 4 · Code: add a deadline · 5 points

Add a time limit for the whole run to `starters/agent/mini_agent.py`. Pass the clock in as a function so that tests do not have to wait. Write a test with a fake model that is slow. The outcome must show that the deadline stopped the run.

**Your answer:**
