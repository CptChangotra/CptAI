# Sheet 19 · Fine-tuning, LoRA and distillation

AI Engineering · exercise sheet 19 · 20 points

**Name:**

**Date:**

Read Lesson 19 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 19.”*

## Problem 1 · Choose the remedy · 4 points

Choose *better prompt*, *search or lookup*, *schema* or *fine-tuning*. Use each one once and give a reason.

- (a) Prices change every week, and the model gives old ones.
- (b) The output must always be valid JSON.
- (c) The model does not know your categories. The prompt does not mention them.
- (d) After good prompts and many examples, the model still misses a stable house style.

**Your answer:**

## Problem 2 · Count the parameters · 6 points

A weight matrix $W$ has 3,072 rows and 1,024 columns. You use LoRA with rank 16, so $W'=W+BA$.

- (a) Give the shapes of $B$ and $A$. **(2 points)**
- (b) How many numbers are trained? **(1 point)**
- (c) How many would be trained with full fine-tuning, and what is the factor? **(2 points)**
- (d) What happens to your result in (b) if the rank is doubled? **(1 point)**

**Your answer:**

## Problem 3 · Check the data · 5 points

The model should choose between `timeout`, `no_match` and `permission_denied`.

| Set | Input | Label |
| --- | --- | --- |
| Training | 504 after 30 s | `timeout` |
| Training | 504 after 31 s | `no_match` |
| Training | 200, zero rows | `no_match` |
| Test | 504 after 30 s | `timeout` |

Find three problems and suggest fixes for two of them.

**Your answer:**

## Problem 4 · Code: split by group · 5 points

Write `split(records, test_share, seed)`. Every record has an incident ID. All records of one incident must end up on the same side, and the same seed must always give the same split. Test both properties.

**Your answer:**
