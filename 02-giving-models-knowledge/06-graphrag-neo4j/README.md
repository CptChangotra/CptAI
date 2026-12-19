# GraphRAG with Neo4j

**Predict first** — A deployment record contains neither “exam” nor “registration”. What fact would make it the most useful record in the search?

**Need** — Find facts whose relevance depends on how entities are connected.  
**Why it helps** — A [path](https://en.wikipedia.org/wiki/Path_(graph_theory)) can join records that share no useful search terms.\
**How it works** — Resolve the starting entity, follow specific relationships, then give the model the resulting evidence.

## Why ordinary retrieval can miss the answer

Exam registration starts timing out at 10:00 [UTC](https://en.wikipedia.org/wiki/Coordinated_Universal_Time). You have four records.

| Source | Fact |
| --- | --- |
| Service catalog | `registration` calls `identity`. |
| Request [trace](https://en.wikipedia.org/wiki/Observability_(software)#Traces) | `identity` calls `token-store`. |
| Deployment log | `token-store` received change `D42` at 09:52. |
| Ownership registry | `platform` owns `token-store`. |

A search for “exam registration timeout” might rank last semester's registration postmortem first. The crucial deployment record never mentions registration. Even a good [embedding model](https://en.wikipedia.org/wiki/Embedding_(machine_learning)) has little reason to rank `D42` highly from that query alone.

In **[retrieval-augmented generation (RAG)](https://en.wikipedia.org/wiki/Retrieval-augmented_generation)**, the application looks up evidence and includes it in the model's input before it generates an answer. The retrieval step determines which facts the model gets to see. With a [graph](https://en.wikipedia.org/wiki/Graph_(discrete_mathematics)), you can select facts by [reachability](https://en.wikipedia.org/wiki/Reachability), direction, relationship type and time.

## How the data becomes an answer

**At ingestion**, map records onto stable IDs. In [Neo4j](https://en.wikipedia.org/wiki/Neo4j), labels describe node types, relationships carry direction and type, and properties hold values. Preserve source IDs so you can verify each claim. Treat aliases like `auth` and `identity` carefully. Splitting one service into two nodes breaks the path. Merging unrelated services invents a path.

```mermaid
flowchart TD
    accTitle: Two calls connect registration to deployment D42 and its owner
    R["registration"] -->|CALLS| I["identity"]
    I -->|CALLS| T["token-store"]
    T -->|OWNED_BY| P["platform"]
    T -->|HAD_DEPLOY| D["D42 · 09:52 UTC"]
```

**At query time**, start with an exact ID if you have one. For a vague phrase like “exam signup”, use a text or vector index to find candidate starting nodes. Then expand only along relationships relevant to the question.

### Cypher lookup

Find deployments on dependencies one or two calls downstream in the 30 minutes preceding the incident. Bind `$service` to `"registration"` and `$at` to an [ISO timestamp](https://en.wikipedia.org/wiki/ISO_8601) such as `"2026-10-12T10:00:00Z"`. Store `d.at` as a zoned datetime.

```cypher
MATCH p = (s:Service {id: $service})-[:CALLS]->{1,2}(dep:Service)
MATCH (dep)-[:HAD_DEPLOY]->(d:Deployment)
WHERE dep <> s
  AND d.at >= datetime($at) - duration('PT30M')
  AND d.at < datetime($at)
OPTIONAL MATCH (dep)-[:OWNED_BY]->(team:Team)
RETURN [n IN nodes(p) | n.id] AS path,
       d.id AS change, d.at AS deployed, team.id AS owner
ORDER BY deployed DESC
LIMIT 10
```

- `->{1,2}` bounds the number of calls. Reversing the arrow asks which services depend on registration.
- `dep <> s` excludes a return to the original service through a [cycle](https://en.wikipedia.org/wiki/Cycle_(graph_theory)).
- `OPTIONAL MATCH` keeps a deployment visible even if its owner is missing.
- `LIMIT` bounds returned rows. The database may still explore many paths before sorting.

**At generation**, pass the returned rows and question to the model. Ask it to distinguish observations from hypotheses. A defensible answer would be “Contact Platform first. Registration reaches token-store through identity, and D42 went live eight minutes before the timeouts. Check token-store latency across the rollout to test that lead.” Timing and reachability alone cannot establish cause.

[Neo4j Live: Essential GraphRAG (Neo4j)](https://www.youtube.com/watch?v=X4IFOiYdm4w)

[GraphRAG Explained: Knowledge Graphs & Cypher (IBM Technology)](https://www.youtube.com/watch?v=Za7aG-ooGLQ)

For a guided Neo4j and [Cypher](https://en.wikipedia.org/wiki/Cypher_(query_language)) walkthrough, see [Knowledge Graphs for RAG on DeepLearning.AI](https://www.deeplearning.ai/short-courses/knowledge-graphs-rag/).

## When is the graph worth maintaining?

| Typical question | Start with |
| --- | --- |
| Who owns this exact service? | Indexed lookup or [SQL join](https://en.wikipedia.org/wiki/Join_(SQL)) |
| Which past reports describe similar symptoms? | Keyword or vector retrieval |
| Which recently changed dependencies are shared by three failing services? | Bounded [traversals](https://en.wikipedia.org/wiki/Graph_traversal) and [set intersection](https://en.wikipedia.org/wiki/Intersection_(set_theory)) |

**Debugging** — Inspect the rows before reading the generated answer. Missing `D42` suggests a retrieval problem. A row containing `D42` followed by a claim of proven causation points to the generation or verification step. For historical incidents, check that the graph reflects the topology at incident time.

**Terminology** — This note uses [GraphRAG](https://en.wikipedia.org/wiki/GraphRAG) in the broad sense of graph-based retrieval for generation. [Microsoft GraphRAG](https://microsoft.github.io/graphrag/) is a specific approach that also builds communities and summaries from text.

## Trace one row by hand

Start at `registration`. One call reaches `identity`. It has no recorded deployment, so it contributes no row. The second call reaches `token-store`. D42 falls inside the time window. The ownership match adds `platform`.

```text
path                                      change   deployed   owner
[registration, identity, token-store]      D42      09:52 UTC  platform
```

Delete the ownership edge. You still know *what changed*. You have lost *whom to contact*. A mandatory ownership join would hide both facts. This is how a query design choice can quietly turn missing metadata into missing evidence.

**System test** — Run the same retrieval with and without that ownership edge. Expect the same path and change ID both times, with a null owner in the second result. [More eval cases](../../04-reliable-systems/13-evals/README.md)

```mermaid
flowchart TD
    accTitle: The same missing edge has two different query outcomes
    D["D42 found on token-store"] --> O{"Owner edge exists?"}
    O -->|Yes| P["D42 and Platform"]
    O -->|No| M{"Join type"}
    M -->|MATCH| X["Row disappears"]
    M -->|OPTIONAL MATCH| K["Keep D42 with a null owner"]
```

## Check yourself

1. Why might increasing the number of retrieved text chunks still miss D42?
2. Which edge direction answers “what could break if token-store fails?”
3. In a package graph, both `app → auth → parser` and `app → importer → parser` reach the same vulnerable version. How many affected apps and how many paths should you report?

<details>
<summary>Worked answers</summary>

1. A larger result set can help, but similarity ranking has no guarantee that a dependency path is represented. The deployment becomes relevant through the two recorded calls.
2. Start at token-store and follow incoming `CALLS` edges to callers. You reach identity and then registration. This shows potential exposure. A fallback could keep either caller healthy.
3. One distinct app, two supporting paths. Count distinct app IDs for impact and keep both paths for remediation. Removing only one dependency could leave the other path intact.

</details>

[Neo4j RAG guide](https://neo4j.com/docs/neo4j-graphrag-python/current/user_guide_rag.html) · [Cypher path syntax](https://neo4j.com/docs/cypher-manual/current/patterns/variable-length-paths/) · [All notes](../../index.md) · [DeepLearning.AI × Neo4j · Knowledge Graphs for RAG](https://www.deeplearning.ai/short-courses/knowledge-graphs-rag/)

---

← [05 · RAG, chunking and reranking](../05-rag/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [07 · Model Context Protocol](../../03-giving-models-capabilities/07-mcp/README.md) →
