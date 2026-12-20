# Sheet 01 · LLM fundamentals · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · True or false · 4 points

All four are false. 1 point each, only with a valid reason.
- (a) Temperature changes how a token is chosen. It adds no facts.
- (b) The correction is only text in this conversation. Weights change during training.
- (c) It runs the same loop and writes extra tokens before the answer.
- (d) Rare words split into several tokens, and punctuation can be a token too.

## Problem 2 · Decode by hand · 6 points

- (a) A and B stay, because 0.50 alone is below 0.7 and 0.75 reaches it. New values 0.667 and 0.333. 1 point for the set, 1 for rescaling.
- (b) Squares are 0.25, 0.0625, 0.0225, 0.01, with sum 0.345. Result 0.725, 0.181, 0.065, 0.029. 1 point for the method, 1 for rescaling, 1 for correct values. Accept rounding differences.
- (c) No. The weights and the input are the same. Only the choice among tokens changes. 1 point.

## Problem 3 · Plan a context window · 5 points

- (a) 16,000 − 2,000 − 900 − 1,600 − 3,500 = 8,000. 1 point.
- (b) 6, using 7,200 tokens. 1 point.
- (c) There is no room for the reply, so it is cut off or the request is rejected. 1 point.
- (d) 1 point each for two of these. Higher cost, slower answers, important facts get overlooked in long input, irrelevant or contradictory text distracts.

## Problem 4 · Code: sample a token · 5 points

- 1 point. Sorts by probability, highest first.
- 1 point. Includes the token that crosses the threshold.
- 1 point. Rescales, or draws in a way that has the same effect.
- 1 point. Frequencies near 0.667 for A and 0.333 for B, and exactly zero for C and D. Differences of one or two percentage points are normal.
- 1 point. A correct comparison that names random variation as the cause of the small difference.
