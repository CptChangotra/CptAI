# Sheet 20 · Local inference and deployment · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · True or false · 4 points

1 point each, only with a valid reason.
- (a) False. Weights, cache and overhead have to fit in memory.
- (b) False. Rounding can change answers, so test it on your tasks.
- (c) False. Tools, logs or a fallback service can still send data.
- (d) True.

## Problem 2 · Does it fit? · 6 points

- (a) 8 × 10⁹ × 4 / 8 = 4 GB. 1 point.
- (b) 2 × 32 × 8 × 128 × 2 = 131,072 bytes = 128 KiB. 1 point.
- (c) 512 MiB per conversation, so 1.5 GiB, about 1.61 GB. 2 points, or 1 for one conversation only.
- (d) 4 + 1.61 = 5.61 GB, so no, even before any overhead. 1 point for the sum, 1 for mentioning overhead or a way out, such as fewer conversations.

## Problem 3 · Read the numbers · 5 points

- (a) 1,000 tokens per second read and 20 written. 1 point each.
- (b) 7.5 s. 1 point. Also accept less, if the learner explains that the processed input may be reused.
- (c) 100 / 4 = 25 tokens per second. 1 point. The measured 20 is below the limit, so it fits. 1 point.

## Problem 4 · Code: estimate or measure · 5 points

Option A.
- 2 points. Correct weights and cache.
- 1 point. Units are handled correctly, GB and GiB are not mixed up.
- 1 point. A test with the numbers from Problem 2.

Option B.
- 2 points. Both requests with all three values.
- 1 point. The exact model name and settings.
- 1 point. The values fit together, for example tokens divided by time gives the stated speed.

Both options, 1 point. A real limit, such as missing overhead, answer quality or several users at once.
