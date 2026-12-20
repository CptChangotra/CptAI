# Sheet 15 · Caching, latency and cost · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · May you reuse it? · 4 points

1 point each, with a reason.
- (a) Only after checking that this user has the same access.
- (b) Yes, up to the first difference. The answer is still generated new.
- (c) Yes.
- (d) No. The evidence may have changed.

## Problem 2 · Work out the price · 6 points

- (a) 3,000 + 4,000 + 5,000 + 6,000 = 18,000. 2 points, or 1 with a slip.
- (b) 18,000 × 3 / 10⁶ = 0.054. 800 × 15 / 10⁶ = 0.012. Total 0.066 euros. 1 point each for input and output.
- (c) Repeated 3,000 + 4,000 + 5,000 = 12,000, new 6,000. 0.018 + 0.0036 + 0.012 = 0.0336 euros. 1 point for the split, 1 for the result. The 200 reply tokens count as part of the 1,000 added per turn.

## Problem 3 · The cheap model · 5 points

- (a) A 0.02 / 0.7 = 0.0286 euros. B 0.05 / 0.95 = 0.0526 euros. 1 point each.
- (b) A 0.02 + 0.3 × 0.50 = 0.17 euros. B 0.05 + 0.05 × 0.50 = 0.075 euros. 1 point each.
- (c) B. The price of a failure decides, not the price of a call. 1 point.

## Problem 4 · Code: simulate an agent run · 5 points

Expected values in euros.

| Turns | Input tokens | Without reuse | With reuse |
| --- | --- | --- | --- |
| 5 | 25,000 | 0.0900 | 0.0414 |
| 10 | 75,000 | 0.2550 | 0.0849 |
| 20 | 250,000 | 0.8100 | 0.1944 |

- 2 points. Correct without reuse. It must also give 0.066 for 4 turns.
- 2 points. Correct with reuse. It must also give 0.0336 for 4 turns.
- 1 point. Says that doubling the turns more than doubles the cost, and that reuse saves more on longer runs.
