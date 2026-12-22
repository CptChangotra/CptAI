# Sheet 20 · Local inference and deployment

AI Engineering · exercise sheet 20 · 20 points

**Name:**

**Date:**

Read Lesson 20 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 20.”*

## Problem 1 · True or false · 4 points

Decide and give a one-sentence reason. An answer without a reason earns no point.

- (a) If the model file fits on the disk, the model runs.
- (b) A model with fewer bits per weight gives the same answers.
- (c) With a local model, no data can leave the computer.
- (d) The second request can be faster because the weights are already loaded.

**Your answer:**

## Problem 2 · Does it fit? · 6 points

A model has 8 billion parameters with 4 bits each. It has 32 layers, 8 key-value heads, a head dimension of 128 and 2 bytes per stored number.

- (a) How much memory do the weights need? **(1 point)**
- (b) How much cache does one token need? **(1 point)**
- (c) How much cache do three conversations with 4,096 tokens each need? **(2 points)**
- (d) You have 5.5 GB of free memory. Does it fit? **(2 points)**

**Your answer:**

## Problem 3 · Read the numbers · 5 points

A request loads the model for 3 s, reads 1,500 input tokens in 1.5 s and writes 120 tokens in 6 s.

- (a) How many tokens per second does it read, and how many does it write? **(2 points)**
- (b) How long does the same request take when the model is already loaded? **(1 point)**
- (c) The memory delivers 100 GB/s, and the weights take 4 GB. What is the upper limit for writing? Does it fit the measurement? **(2 points)**

**Your answer:**

## Problem 4 · Code: estimate or measure · 5 points

Choose one.

- A) Write a function that estimates weights, cache and total memory from the numbers in Problem 2. Test it against your results.
- B) Run a local model. Measure a first and a second request and report loading time, reading speed, writing speed and the exact model name.

Finish with one sentence on what your estimate or measurement does not tell you.

**Your answer:**
