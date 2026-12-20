# Sheet 16 · Best practices for building agents · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · The smallest design · 4 points

1 point each, with a reason.
- (a) No model. A catalog lookup.
- (b) One model call.
- (c) Workflow. Two fixed steps.
- (d) Agent. The next step depends on what was found.

## Problem 2 · Two clocks · 6 points

- (a) 13:30 and 13:58. 1 point each, minus 1 for each wrong extra, not below 0.
- (b) 14:00 and 14:20. The window is 14:00 to just before 14:30. 2 points, or 1 with one mistake. None of the relevant ones is found.
- (c) 13:30, 13:58, 14:00 and 14:20. 1 point. It includes two that came too late, and it fails again if somebody looks at 15:00. The window has to depend on the incident time. 1 point.

## Problem 3 · Make a diagnosis · 5 points

- (a) The status of the lookup, and whether the result is in the next input. 1 point.
- (b) The exact input of the next model call. The result may be missing or cut off. 1 point.
- (c) The tool result and the real state of the external system. 1 point.
- 1 point for a fix that fits the cause and changes one thing. 1 point for a test that would fail without the fix.

## Problem 4 · Plan a release · 5 points

1 point for each element.
- Old and new version run on the same saved cases, including failures and missing data.
- Results are compared case by case, with cost per solved task and time.
- The start is limited, for example to a small share of users or read-only.
- A clear number or event, chosen in advance, that leads to going back, and a way to do it.
- Something to watch after release, or a plan for an outage of the model.
