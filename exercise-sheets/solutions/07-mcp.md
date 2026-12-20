# Sheet 07 · Model Context Protocol · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Who does what? · 4 points

1 point each. (a) server, (b) model, (c) host, (d) client.

## Problem 2 · Which kind of result? · 6 points

1 point each.
- (a) Protocol error.
- (b) isError true. The model can read the message and try again.
- (c) isError false. Finding nothing is an answer.
- (d) isError true.
- (e) Protocol error. The request is malformed.
- (f) isError true.

## Problem 3 · Is it worth it? · 5 points

- (a) 4 × 6 = 24 connections, and 4 + 6 = 10 parts. 1 point each.
- (b) For example one application calling its own function. 1 point.
- (c) 1 point for a real risk, such as code running with your permissions, hidden instructions in tool descriptions, or data sent to the server. 1 point for a matching protection, such as reading the code, a sandbox, narrow access rights or approval for changes.

## Problem 4 · Code: add a tool · 5 points

- 1 point. The tool is listed with a useful description and an input schema.
- 1 point. Correct result for token-store.
- 1 point. Unknown service and no changes can be told apart.
- 1 point. Bad arguments return isError true.
- 1 point. New self-tests for these cases, with output. The old tests still pass.
