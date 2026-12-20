# Sheet 02 · LLM APIs, structured outputs and tool calls · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Who does it? · 4 points

1 point each, with a short reason.
- (a) Model. It only writes a request.
- (b) Application. The model never runs anything.
- (c) Application. The model cannot enforce access.
- (d) Model, in a second call that contains the result. Also accept the application if the learner explains that a fixed template would do.

## Problem 2 · Count the tokens · 6 points

- (a) 300, 700, 1,100. 1 point each.
- (b) 300 + 700 + 1,100 + 1,500 + 1,900 = 5,500. 2 points, or 1 for a correct method with a slip.
- (c) 200 + 100 + 300 + 100 = 700. 1 point.

## Problem 3 · Handle the failure · 5 points

1 point each, with a reason.
- (a) Retry after a growing delay, respecting Retry-After.
- (b) Report as a configuration error. The same request will fail again. Accept reject.
- (c) Reject the partial data. A new call with a higher limit or a smaller task is fine.
- (d) Reject. It breaks the schema. One retry with the error message is fine.
- (e) Report that the owner is unknown. This is a valid answer, not a failure.

## Problem 4 · Code: retry with care · 5 points

- 1 point. Separates temporary errors (429, 5xx, timeout) from permanent ones (400, 401, 403).
- 1 point. The delay grows. Random jitter is welcome but not required.
- 1 point. Stops after the limit and raises or returns the last error.
- 2 points. All three tests exist, and the permanent error is called exactly once. 1 point if one test is missing.
