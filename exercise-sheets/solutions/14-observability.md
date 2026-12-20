# Sheet 14 · Observability and debugging · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Which signal? · 4 points

1 point each, with a reason.
- (a) Metric.
- (b) Trace.
- (c) Log. Also accept a trace if the learner says that the span stores the message.
- (d) Trace. It shows the order and the input of the model call.

## Problem 2 · Find the slow path · 6 points

- (a) 0.5 + max(3, 2 + 2) + 1.5 = 6 s. 2 points, or 1 for a correct drawing with a slip.
- (b) Planning, A, C, generation. 1 point.
- (c) Nothing. A and C still take 4 s. 1 point.
- (d) A and C now take 3 s, the same as B, so the total is 5 s and you save 1 s. 2 points, or 1 for the correct new length of A and C.

## Problem 3 · Find the first difference · 5 points

- (a) The service ID that was sent. 1 point.
- (b) The step that creates the tool arguments from the question, or the missing check on them. Not the database. 1 point.
- (c) “No owner exists” claims more than the lookup showed. No record was found for this ID. 1 point.
- (d) 1 point for a fix, such as checking IDs against the catalog and returning a clear message. 1 point for a test that sends the wrong form and expects that message, or asks the question and expects the correct ID.

## Problem 4 · Code: write spans · 5 points

- 1 point. All spans of one request share the run ID.
- 1 point. Parent IDs are correct for nested steps.
- 1 point. A duration is recorded, also when the step fails.
- 1 point. The failed step has an error status, and the error is not swallowed.
- 1 point. The output lines are valid JSON and match the code.
