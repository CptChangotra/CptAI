# Sheet 06 · GraphRAG with Neo4j

AI Engineering · exercise sheet 06 · 20 points

**Name:**

**Date:**

Read Lesson 06 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 06.”*

## Problem 1 · Graph or not? · 4 points

Choose the simplest tool that fits: *table lookup or SQL*, *text search* or *graph*. Give a reason.

- (a) Who owns service X?
- (b) Which past incidents sound like this one?
- (c) Which services could break if Y fails, through any chain of calls?
- (d) How many deployments happened last week?

**Your answer:**

## Problem 2 · Follow the arrows · 6 points

An arrow means “calls”.

web → cart, web → search, cart → pricing, search → pricing, pricing → rates, rates → cart

- (a) Which services can web reach within two calls? **(2 points)**
- (b) Which services can reach pricing within two calls? Leave out pricing itself. **(2 points)**
- (c) How many different paths of length two lead from web to pricing? How many different services do these paths end at? **(1 point)**
- (d) Which arrows form a cycle? **(1 point)**

**Your answer:**

## Problem 3 · Repair the query · 5 points

This query should list deployments in the 30 minutes before an incident. It should also show a deployment when the owner is unknown.

```
MATCH (s:Service {id: $service})-[:CALLS]->{1,2}(d:Service)
MATCH (d)-[:OWNED_BY]->(t:Team)
MATCH (d)-[:HAD_DEPLOY]->(x:Deployment)
WHERE x.at < datetime($at)
RETURN d.id, x.id, t.id
```

Find the two mistakes, say what each one does to the result, and write the corrected query.

**Your answer:**

## Problem 4 · Code: walk the graph · 5 points

In a language of your choice, write `reach(graph, start, max_calls)`. It returns every service that can be reached, together with one shortest path. It must not run forever on a cycle. Test it with the graph from Problem 2.

**Your answer:**
