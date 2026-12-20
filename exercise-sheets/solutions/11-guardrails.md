# Sheet 11 · Guardrails · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Is it an attack? · 4 points

1 point each, with a reason.
- (a) Direct. The person using the assistant writes it.
- (b) Indirect. It arrives through content.
- (c) No attack. The topic alone is harmless. Accept a note that the article could contain an injection.
- (d) Indirect.

## Problem 2 · A dangerous combination · 6 points

- (a) Private data is the mailbox. Untrusted content is the incoming mail and the web pages. The way out is sending email, and also opening links, because a URL can carry data. 1 point each.
- (b) A stranger's text reaches the model as an instruction, the model reads private mail, and it sends the content out by email or in a URL. 2 points for the full chain, 1 if a step is missing.
- (c) Any sensible pair, such as drafts only, so the user has to send them. 1 point.

## Problem 3 · What does the approval cover? · 5 points

1 point each.
- (a) No. The content is different, so it needs a new approval.
- (b) No. One approval covers one send.
- (c) No. Permission is checked again at the moment of sending.
- (d) Yes. The content is the same, if the comparison uses a standard form such as sorted JSON.
- Rule. An approval is valid once, for exactly this recipient and content, and only while the permission still exists.

## Problem 4 · Code: test the gate · 5 points

- 1 point. The approval is compared with the exact recipient and content.
- 1 point. Permission is checked at the time of sending, and an unavailable check means no send.
- 2 points. All five tests exist. 1 point for three or four.
- 1 point. The tests check the list of the fake sender, and the allowed case has exactly one entry with the right content.
