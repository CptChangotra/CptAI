# Sheet 19 · Fine-tuning, LoRA and distillation · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Choose the remedy · 4 points

1 point each, with a reason.
- (a) Search or lookup. The facts change.
- (b) Schema.
- (c) Better prompt. The cheapest step was not tried yet.
- (d) Fine-tuning. A stable behavior, after cheaper steps failed.

## Problem 2 · Count the parameters · 6 points

- (a) B is 3,072 × 16 and A is 16 × 1,024. 1 point each.
- (b) 49,152 + 16,384 = 65,536. 1 point.
- (c) 3,145,728, which is 48 times as many. 1 point each.
- (d) It doubles to 131,072. 1 point.

## Problem 3 · Check the data · 5 points

1 point for each problem.
- The same example is in training and test, so the test measures memory.
- “504 after 31 s” has the wrong label, or at least one that contradicts the first row.
- `permission_denied` never appears.
- Also accept that four examples are far too few.

1 point for each of two fixes. Split by incident before anything else, write a labeling rule and check the labels again, collect examples for the missing class.

## Problem 4 · Code: split by group · 5 points

- 2 points. Splits the incident IDs, not the records.
- 1 point. Same seed gives the same result. Watch for sets in Python, whose order can change between runs.
- 1 point. A test that no incident is on both sides.
- 1 point. A test that no record is lost and that the split can be repeated.
