# Sheet 03 · Prompt and context engineering

AI Engineering · exercise sheet 03 · 20 points

**Name:**

**Date:**

Read Lesson 03 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 03.”*

## Problem 1 · Find the problems · 4 points

Read this prompt.

```
You are a genius. Classify the ticket. Do not make mistakes!!!
Ticket: The app is slow and I was charged twice.
```

Name two problems that can lead to a wrong or unusable answer, and fix each one.

**Your answer:**

## Problem 2 · Write the prompt · 6 points

Write a complete prompt that sorts support tickets into *billing*, *technical* or *other*. It must work for the ticket in Problem 1 and for a ticket that only says “Hello?”.

**Your answer:**

## Problem 3 · Choose the context · 5 points

A customer asks for a refund. You have 900 tokens for evidence and these candidates.

| Item | Tokens |
| --- | ---: |
| Current refund policy | 400 |
| Last year's refund policy | 380 |
| The customer's message | 120 |
| The disputed order | 150 |
| Complete order history | 2,500 |
| Summary of the chat so far | 200 |

- (a) Which items do you send? Give the total. **(3 points)**
- (b) Why is it risky to include last year's policy “just in case”? **(1 point)**
- (c) What should you record about the items you left out? **(1 point)**

**Your answer:**

## Problem 4 · Design a fair comparison · 5 points

You want to know whether your prompt from Problem 2 is better than the one from Problem 1. Write six test tickets with the labels you expect. Then describe how you would compare the prompts and what you would report. Running it is optional.

**Your answer:**
