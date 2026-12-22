# Sheet 02 · LLM APIs, structured outputs and tool calls

AI Engineering · exercise sheet 02 · 20 points

**Name:**

**Date:**

Read Lesson 02 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 02.”*

## Problem 1 · Who does it? · 4 points

A user asks “Who owns token-store?”. The model has a tool for looking up owners. For each step, write *model* or *your application*, and say why in a few words.

- (a) Writes down the tool name and its arguments.
- (b) Runs the database query.
- (c) Checks whether this user may see the record.
- (d) Turns the query result into a sentence.

**Your answer:**

## Problem 2 · Count the tokens · 6 points

A chat has a system message of 200 tokens. Every user message has 100 tokens and every reply has 300. The full history is sent on every turn.

- (a) How many input tokens are sent on turns 1, 2 and 3? **(3 points)**
- (b) How many input tokens are sent in total over 5 turns? **(2 points)**
- (c) You now send only the system message, the previous question with its reply, and the new question. How many input tokens does each turn need from turn 2 on? **(1 point)**

**Your answer:**

## Problem 3 · Handle the failure · 5 points

For each result, choose *retry*, *reject* or *report to the user*, and give a reason.

- (a) HTTP status 429.
- (b) HTTP status 401.
- (c) The stop reason is the length limit and the JSON ends in the middle.
- (d) Valid JSON, but the required key `owner` is missing.
- (e) `{"owner": null}`, and the schema allows null.

**Your answer:**

## Problem 4 · Code: retry with care · 5 points

Write `call_with_retry(fn, attempts, sleep)`. It retries only errors that may go away by themselves, waits longer each time and gives up after the allowed number of attempts. Pass `sleep` in as a parameter so that tests do not wait. Hand in the code and three tests: success on the second attempt, a permanent error, and every attempt failing.

**Your answer:**
