# Sheet 08 · Agents and the agentic loop · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Workflow or agent? · 4 points

1 point each. The reason must say who chooses the next step.
- (a) Workflow. The order is fixed in code.
- (b) Workflow, called routing. The model gives a label and code defines the branches.
- (c) Agent. The model chooses the next step.
- (d) Workflow. Code decides about the retry.

## Problem 2 · Trace the loop · 6 points

- (a) First tool executed, count 1, even though it timed out. Second executed, count 2. Third rejected, count stays 2. 1 point each.
- (b) 8. System, user, reply 1, result 1, reply 2, results 2 and 3, reply 3. 2 points, or 1 if the learner forgot only one message.
- (c) The model needs to know that the call did not run, so it can answer with what it has. 1 point.

## Problem 3 · Improve a tool · 5 points

1 point for each part.
- Name says what is searched, for example `search_incident_reports`.
- Parameters have clear names and types. The unclear `flag` is renamed or removed.
- Description says what it does and when to use it.
- Result is short, for example the five best matches with IDs and a way to fetch more.
- Error message says what happened and what to try next.

## Problem 4 · Code: add a deadline · 5 points

- 2 points. The deadline is checked before every model call and before every tool call. 1 point if only one of them.
- 1 point. The clock is passed in.
- 1 point. A distinct outcome such as `deadline`, different from running out of turns.
- 1 point. A test that proves it without real waiting. Extra credit in words, not points, for noting that a check between calls cannot interrupt a call that hangs.
