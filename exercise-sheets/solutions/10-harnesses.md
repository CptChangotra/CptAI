# Sheet 10 · Harnesses · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Prompt or code? · 4 points

1 point each, with a reason.
- (a) Prompt. It is about style and nothing breaks if it is missed.
- (b) Code. The program that starts tools can count.
- (c) Code or a sandbox. A prompt cannot stop a wrong path.
- (d) Prompt. A length check in code may be added.

## Problem 2 · Keep the budget · 6 points

- (a) 14 seconds used and 1 call left. 1 point each. The timeout counts as a call.
- (b) Yes, one slot and 6 seconds are left, so its timeout is at most 6 seconds. It will probably be cut off. 1 point for the timeout, 1 for the consequence. Accept refusing the call if the learner argues that it cannot finish.
- (c) It may report the result of call 1 and say that calls 2 and 3 gave no information. It must not claim that everything is normal or that nothing was found. 1 point each.

## Problem 3 · Two calls, one slot · 5 points

- (a) A checks and sees 1. B checks and sees 1. A subtracts and runs. B subtracts and runs. 3 points for a complete order in which both checks come before the first subtraction. 1 point for only naming the problem.
- (b) Check and subtract in one step that cannot be interrupted, for example with a lock, and run the tool only if that worked. 2 points. 1 point if the tool runs while the lock is held without a comment, because it makes all calls wait.

## Problem 4 · Code: a guarded call · 5 points

- 1 point. An unknown tool is rejected and uses no slot.
- 1 point. The slot is reserved before the tool runs.
- 1 point. An error in the tool becomes a status and does not end the program.
- 2 points. All four tests, and at least one counts how often the tool really ran. 1 point if one is missing.
