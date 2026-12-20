# Sheet 18 · Multi-agent architectures · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · One, many or none? · 4 points

1 point each, with a reason.
- (a) Parallel function calls. Everything is known in advance.
- (b) One agent. Each step depends on the last.
- (c) Several agents. The branches are independent and each needs its own context.
- (d) One agent. The parts depend on each other, so splitting the work causes conflicts.

## Problem 2 · Time and budget · 6 points

- (a) 2 + 5 + 8 + 6 + 3 = 24 s, and 2 + 8 + 3 = 13 s. 1 point each.
- (b) The third worker starts when the 5-second worker ends and finishes 11 s after the start. 2 + 11 + 3 = 16 s. 2 points, or 1 for a correct drawing with a slip.
- (c) 16 / 3 gives 5 each with 1 left. 1 point. Keep it with the lead as a reserve, or hand it out on request. 1 point.

## Problem 3 · Workers disagree · 5 points

- (a) Team Y. 1 point. S2 covers 11:00, while S1 only shows the state at 12:00. 1 point.
- (b) Two. 1 point.
- (c) Two workers read the same source, and it does not answer the question about 11:00. 1 point.
- (d) Unknown. No source covers 11:00. 1 point.

## Problem 4 · Code: combine findings · 5 points

- 1 point. Uses only findings that cover the time.
- 1 point. Reports a gap and does not guess.
- 1 point. Reports a conflict when valid findings name different owners.
- 1 point. Counts the same source only once.
- 1 point. Tests for owner found, gap, conflict and repeated source.
