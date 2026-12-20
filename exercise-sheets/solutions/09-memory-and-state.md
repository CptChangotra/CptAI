# Sheet 09 · Memory and state management · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Where does it belong? · 4 points

1 point each, with a reason.
- (a) Long-term memory, stored for this user.
- (b) Run state. It must survive a restart.
- (c) Look it up live. A stored copy goes stale.
- (d) Model context.

## Problem 2 · Recover from a crash · 6 points

2 points per case, 1 for the state of the service and 1 for the action.
- (a) No ticket exists. Send with op-9.
- (b) The ticket probably exists. Ask the service, or send again with the same key.
- (c) The ticket exists. Do nothing.
- A strong answer notes that the worker cannot tell (a) from (b), because both look like “pending”. The same action, sending with op-9, is safe in both.

## Problem 3 · Shorten the history · 5 points

1 point for each item that survives in a usable form.
- The goal.
- The rule not to contact anyone.
- D42, token-store and 09:52 UTC, all exact.
- The catalog already failed twice.
- The file name run-88.log, without the log text.
- Take off 1 point if the summary is longer than 60 words or invents something.

## Problem 4 · Code: one ticket only · 5 points

- 1 point. The service returns the same ticket for the same key.
- 1 point. The worker saves “pending” before it sends.
- 2 points. Tests for all three crash points, each followed by a restart. 1 point for two of them.
- 1 point. The tests count tickets at the service and do not only read the worker's own state.
