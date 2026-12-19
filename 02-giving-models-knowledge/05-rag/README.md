# RAG, chunking and reranking

**Predict first** — A course manual says “Late enrollment is allowed.” The next paragraph says “Only for exchange students.” What happens when search retrieves just the first paragraph?

**Need** — Answer from private, changing or specialized documents and show the evidence.  
**Why it helps** — [Retrieval-augmented generation (RAG)](https://en.wikipedia.org/wiki/Retrieval-augmented_generation) lets an application replace or update the material supplied to a model without retraining it.\
**How it works** — Prepare an [index](https://en.wikipedia.org/wiki/Search_engine_indexing) offline. At query time retrieve candidates, rank them, assemble supporting passages and generate an answer that can be checked against them.

## Two pipelines, two places to debug

```mermaid
flowchart TD
    accTitle: Index documents once, then retrieve evidence for each question
    D["Parse documents"] --> P["Chunk and attach metadata"]
    P --> I[("Search index")]
    I --> R["Retrieve candidates"]
    Q["Question"] --> R
    R --> S["Rerank and select passages"]
    S --> G["Generate and verify answer"]
    Q --> G
```

Start by looking at the parsed source. If a [PDF](https://en.wikipedia.org/wiki/PDF) table lost its column headings, an [embedding](https://en.wikipedia.org/wiki/Embedding_(machine_learning)) cannot restore the relationship between a deadline and its course. Preserve section paths, stable source IDs, effective dates and access scope. Remove superseded chunks when a document changes.

### Choose a unit of evidence

Consider a fictional guide with three sentences.

```text
S1  Standard enrollment closes Friday.
S2  Late enrollment is available until Monday.
S3  This exception applies only to exchange students.
```

A one-sentence chunk containing S2 is easy to retrieve and dangerous to quote alone. A whole handbook carries the condition but may bury it under unrelated policies. Try indexing the section as a unit or finding S2 first and expanding to its parent section. Overlap can preserve a boundary, but repeated text also consumes the evidence budget.

### Retrieve broadly, read narrowly

For “Can a regular student enroll on Sunday?”, retrieve candidates using keyword and [vector search](https://en.wikipedia.org/wiki/Nearest_neighbor_search). Apply access scope throughout. Merge duplicate IDs. If the scores use incompatible scales, combine ranks or evaluate a calibrated combination.

A **bi-encoder** embeds the question and each document independently. You can reuse document vectors across queries. A **cross-encoder** reads a query and candidate together and scores that pair. This often makes it useful as a [reranker](https://en.wikipedia.org/wiki/Learning_to_rank) on a short list. It can reorder retrieved material but cannot promote a missing document.

| Stage | Example result | Failure to watch |
| --- | --- | --- |
| Retrieve | S2, old policy, S1 | S3 absent |
| Expand and filter | Current S1–S3 | Old policy removed, condition restored |
| Generate | “No. The Monday exception covers exchange students only.” | Missing qualifier or invented deadline |
| Verify | Check answer against S1–S3 and effective date | Citation points to a related but unsupported statement |

```mermaid
flowchart TD
    accTitle: One true sentence can support a wrong conclusion
    B["Retrieve S2 · Monday extension"] --> C{"Include S3?"}
    C -->|No| U["Eligibility is unspecified"]
    C -->|Yes| E{"Exchange student?"}
    E -->|Yes| Y["Sunday falls inside the extension"]
    E -->|No| N["Friday deadline applies"]
```

[What is Retrieval-Augmented Generation (RAG)? (IBM Technology)](https://www.youtube.com/watch?v=T-D1OfcDW1M)

## Measure the part that failed

- **Retrieval** — For a question requiring S2 and S3, finding just S2 gives evidence [recall](https://en.wikipedia.org/wiki/Precision_and_recall) of one half. A correct answer may require both.
- **Generation** — Hand the model the full correct evidence. A failure here points to interpretation, instructions or answer verification.
- **Abstention** — Ask for a deadline the sources never specify. Require a clear gap and relevant follow-up rather than an invented date.

If the entire authorized guide is tiny, try supplying it directly. If relevance depends on joining paths across services, continue to [GraphRAG](../06-graphrag-neo4j/README.md).

**System test** — Ask the Sunday question for a regular student and an exchange student. Expect opposite answers grounded in the same section. Remove S3 and require the answer to acknowledge that eligibility is unspecified.

[Python RAG Tutorial with Local LLMs (pixegami)](https://www.youtube.com/watch?v=2TJxpyO3ei4)

## Check yourself

1. Why did the answer fail even when S2 ranked first?
2. Can reranking recover S3 if no candidate contains it?
3. How do you isolate a retrieval failure?

<details>
<summary>Worked answers</summary>

1. The relevant permission was separated from its restriction. Ranking a single true sentence highly can still leave incomplete evidence.
2. No. Change retrieval, chunk boundaries or neighboring context expansion.
3. Give the generator the correct passage directly. Compare that answer with the normal pipeline and inspect exactly what the normal pipeline omitted.

</details>

[Retrieve and rerank](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html) · [Contextual retrieval](https://www.anthropic.com/engineering/contextual-retrieval) · [Runnable starter (`mini_rag.py`)](../../starters/rag/mini_rag.py) · [DeepLearning.AI · Building & Evaluating Advanced RAG](https://www.deeplearning.ai/short-courses/building-evaluating-advanced-rag/)

---

← [04 · Embeddings and vector search](../../01-understanding-llms/04-embeddings-and-vector-search/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [06 · GraphRAG with Neo4j](../06-graphrag-neo4j/README.md) →
