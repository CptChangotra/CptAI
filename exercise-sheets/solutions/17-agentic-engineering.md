# Sheet 17 · Agentic engineering · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Is it evidence? · 4 points

1 point each, with a reason.
- (a) No. It is a claim. Run the tests yourself, and check whether tests were changed.
- (b) Yes, if it fails for the right reason.
- (c) No. Both sides can be wrong in the same way.
- (d) No. The content may still be wrong. Open and check the page.

## Problem 2 · Write the task · 6 points

1 point for each element.
- What should happen, in a form that can be checked.
- How to reproduce the bug, with a small example such as three orders.
- Edge cases, such as zero orders or one order.
- What must stay the same, such as columns or other exports.
- What to hand back, such as the changed files and the test before and after.
- What to do when something is unclear or could not be checked. At most 150 words.

## Problem 3 · Review the change · 5 points

- (a) Saturday is 5, and `> 5` is false for it, so Saturday does not count as weekend. 2 points. The fix is `>= 5`.
- (b) It only checks a Sunday, which works. 1 point.
- (c) 1 point for a Saturday, such as 10 October 2026, expected true. 1 point for a Friday, such as 9 October 2026, expected false.

## Problem 4 · Practice: fix a bug with an agent · 5 points

- 1 point. A task with a result that can be checked.
- 1 point. Test output that fails before the change for the right reason.
- 1 point. The same test passes afterwards.
- 1 point. The change is shown and explained in the learner's own words.
- 1 point. An honest and concrete gap. “Nothing” earns no point.
