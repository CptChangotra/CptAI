# Sheet 01 · LLM fundamentals

AI Engineering · exercise sheet 01 · 20 points

**Name:**

**Date:**

Read Lesson 01 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 01.”*

## Problem 1 · True or false · 4 points

Decide whether each statement is true or false. Give a one-sentence reason. An answer without a reason earns no point.

- (a) With temperature zero, the model's answers are correct.
- (b) If you correct a model during a chat, its weights are updated.
- (c) A reasoning model no longer works by predicting one token after another.
- (d) One token is always one word.

**Your answer:**

## Problem 2 · Decode by hand · 6 points

A model gives these probabilities for the next token.

| Token | A | B | C | D |
| --- | :---: | :---: | :---: | :---: |
| Probability | 0.50 | 0.25 | 0.15 | 0.10 |

- (a) Use top-p with $p=0.7$. Which tokens stay, and what are their new probabilities? **(2 points)**
- (b) Use temperature $0.5$ on the original table. Compute all four new probabilities. Hint: dividing the logits by $T$ is the same as raising each probability to the power $1/T$ and rescaling so that they sum to 1. **(3 points)**
- (c) Does either setting change what the model knows? Explain in one sentence. **(1 point)**

**Your answer:**

## Problem 3 · Plan a context window · 5 points

A model has a context window of 16,000 tokens, shared by input and reply. You reserve 2,000 for the reply. Instructions take 900, tool descriptions 1,600 and the conversation 3,500.

- (a) How many tokens are left for documents? **(1 point)**
- (b) Each document has 1,200 tokens. How many whole documents fit? **(1 point)**
- (c) A colleague fills the whole window with documents and reserves nothing. What goes wrong? **(1 point)**
- (d) Give two reasons not to fill the window even when everything fits. **(2 points)**

**Your answer:**

## Problem 4 · Code: sample a token · 5 points

Write a function `sample(probs, top_p, rng)` that applies top-p and then draws one token at random. Call it 10,000 times with the table from Problem 2 and $p=0.7$. Hand in the code, the measured frequencies and one sentence comparing them with your result from 2(a).

**Your answer:**
