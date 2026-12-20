# Sheet 04 · Embeddings and vector search · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Pick the search · 4 points

1 point each, with a reason.
- (a) Word search. Vectors barely separate E-4012 from E-4013.
- (b) Vector search. The words do not overlap.
- (c) Both. It contains an exact code and a description.
- (d) Neither on its own. Filter on a date field.

## Problem 2 · Search by hand · 6 points

- (a) 24, 50, 90. 2 points, or 1 with one mistake.
- (b) 24/25 = 0.96, 50/50 = 1.00, 90/150 = 0.60. 1 point each.
- (c) Dot product gives C, B, A. Cosine gives B, A, C. C wins on the dot product only because it is long. 1 point for the rankings with the reason.

## Problem 3 · Estimate the size · 5 points

- (a) 2,000,000 × 1,024 × 4 = 8.192 billion bytes, about 8.2 GB or 7.6 GiB. 2 points, or 1 for a correct method with a slip.
- (b) About 2.05 billion. 1 point.
- (c) 1 point for the method and 1 for its cost. Examples are an approximate index that may miss real neighbors, fewer dimensions or fewer bits that may lower quality, and filtering first, which needs correct metadata.

## Problem 4 · Code: exact search · 5 points

- 2 points. Correct cosine and correct order.
- 1 point. Zero vectors are rejected or handled on purpose, with no division by zero.
- 2 points. All three tests exist and check something. 1 point if one is missing.
