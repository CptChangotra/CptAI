# Sheet 06 · GraphRAG with Neo4j · marking key

For the tutor. Do the sheet before you read this.

## Problem 1 · Graph or not? · 4 points

1 point each, with a reason.
- (a) Table lookup. One known ID.
- (b) Text search, by words or vectors.
- (c) Graph. The answer depends on chains of unknown length.
- (d) SQL. It is a count with a date filter.

## Problem 2 · Follow the arrows · 6 points

- (a) cart, search, pricing. 2 points, or 1 with one mistake.
- (b) cart and search directly, web and rates in two calls. 2 points, or 1 with one mistake. Rates is the one most often missed.
- (c) Two paths, and both end at one service, pricing. 1 point.
- (d) cart to pricing, pricing to rates, rates to cart. 1 point.

## Problem 3 · Repair the query · 5 points

- 2 points. The owner is required, so deployments without an owner disappear. 1 for the mistake, 1 for the effect. Fix with OPTIONAL MATCH.
- 2 points. There is no lower time limit, so very old deployments appear. 1 for the mistake, 1 for the effect. Fix with `x.at >= datetime($at) - duration('PT30M')`.
- A service reached by two paths gives repeated rows. Mentioning this, or adding DISTINCT, is a good extra but not one of the two mistakes.
- 1 point. A corrected query with both fixes. The OPTIONAL MATCH has to come after the WHERE for the deployment, or the WHERE must stay attached to the deployment MATCH.

## Problem 4 · Code: walk the graph · 5 points

- 2 points. Breadth-first search or similar that respects the limit.
- 1 point. Returns a correct shortest path for each service.
- 1 point. Handles the cycle and leaves out the start.
- 1 point. A test that confirms the result of 2(a).
