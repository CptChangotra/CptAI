# Sheet 13 · Evals and regression tests · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Choose a grader · 4 points

1 point each, with a reason.
- (a) Code.
- (b) Model as a judge, after comparing it with human labels.
- (c) Code.
- (d) People, here medical experts. They also have to write the rules.

## Problem 2 · How sure are you? · 6 points

- (a) pass@3 = 1 − 0.1³ = 0.999. pass^3 = 0.9³ = 0.729. 1 point each.
- (b) 1.96 × √(0.09 / 50) = 0.083, so about 90% ± 8 points. 2 points, or 1 for a correct method with a slip.
- (c) The difference is well within the noise, so this does not show an improvement. 1 point. Look at the cases that changed, check critical cases first, or run more trials. 1 point for one of these.

## Problem 3 · Grade the judge · 5 points

- (a) (78 + 8) / 100 = 86%. 1 point.
- (b) 78/80 = 97.5% on good answers, 8/20 = 40% on bad answers. 1 point each.
- (c) No. It misses 12 of 20 bad answers, and the 86% hides this. 2 points, or 1 for “no” without using the number for bad answers.

## Problem 4 · Code: catch a boundary bug · 5 points

- 1 point. Deployment added with the exact time.
- The grader compares lists, so the expected IDs must be in the order of `DEPLOYS`. This is a detail of the script, not a mistake in reasoning.
- 1 point. The three cases for the 10:00 incident now expect the new deployment too. The case for the 09:00 incident stays empty.
- 1 point. The new system uses `<` in place of `<=` at the start of the window.
- 1 point. Output showing that it fails where the correct version passes.
- 1 point. The reason comes from the rule that the start is included, not from copying the program's output into the key.
