# RAG, chunking and reranking

**Predict first** — A course manual says “Late enrollment is allowed.” The next paragraph says “Only for exchange students.” What happens when search retrieves just the first paragraph?

**Need** — Answer from private, changing or specialized documents and show the evidence.  
**Why it helps** — [Retrieval-augmented generation (RAG)](https://en.wikipedia.org/wiki/Retrieval-augmented_generation) lets an application replace or update the material supplied to a model without retraining it.  
**How it works** — Prepare an [index](https://en.wikipedia.org/wiki/Search_engine_indexing) offline. At query time retrieve candidates, rank them, assemble supporting passages and generate an answer that can be checked against them.

## Search first, then ask

RAG is an open-book exam. Search for relevant passages, paste them into the prompt and ask the model to answer from them. The model is unchanged. The whole trick is in what you paste.

```text
Answer using only the sources. Cite source IDs in brackets.
If the sources do not settle the question, say what is missing.

Sources
[S1] Standard enrollment closes Friday.
[S2] Late enrollment is available until Monday.
[S3] This exception applies only to exchange students.

Question
Is late enrollment open on Sunday for a regular student?
```

**Do you need retrieval at all?** If all your documents fit comfortably in the context window, try sending everything. Add retrieval when the material is too large, changes often, costs too much to resend or has per-user permissions. Anthropic's [contextual retrieval article](https://www.anthropic.com/engineering/contextual-retrieval) suggests trying the full-prompt route below roughly 200,000 tokens. For code and well-organized files, letting an [agent](../../03-giving-models-capabilities/08-agents/README.md) run ordinary text search can also work without any index.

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

Start by looking at the parsed source. If a [PDF](https://en.wikipedia.org/wiki/PDF) table lost its column headings, an [embedding](https://en.wikipedia.org/wiki/Embedding_(machine_learning)) cannot restore the relationship between a deadline and its course. Preserve section paths, stable source IDs, effective dates and access scope. Remove superseded chunks when a document changes. An outdated policy is often the best match for a question, because it talks about exactly the right topic.

### Choose a unit of evidence

A **chunk** is the piece of text you index and retrieve. Consider a fictional guide with three sentences.

```text
S1  Standard enrollment closes Friday.
S2  Late enrollment is available until Monday.
S3  This exception applies only to exchange students.
```

A one-sentence chunk containing S2 is easy to retrieve and dangerous to quote alone. A whole handbook carries the condition but may bury it under unrelated policies.

| Strategy | Good starting point for | Weakness |
| --- | --- | --- |
| Fixed size, with overlap | Plain text without structure | Cuts through sentences, tables and rules |
| By heading or paragraph | Manuals, wikis, Markdown | Section lengths vary a lot |
| Small chunk for search, parent section for reading | Rules with exceptions, such as S2 and S3 | Uses more of the prompt |
| Chunk plus a generated line of context | Chunks full of “it” and “this” | An extra model call per chunk at indexing time |

Without better information, start by splitting on headings, cap chunks at a few hundred tokens and add about 10–15% overlap. These are starting values to test, not rules. Overlap can preserve a boundary, but repeated text also consumes the evidence budget.

### Retrieve broadly, read narrowly

Search with keywords ([BM25](https://en.wikipedia.org/wiki/Okapi_BM25)) and with [vectors](https://en.wikipedia.org/wiki/Nearest_neighbor_search), then combine. Apply access scope inside the search. Filtering after the top ten are chosen can leave you with nothing.

The two scores use incompatible scales, so adding them is meaningless. **Reciprocal rank fusion (RRF)** ignores scores and uses positions. Each list gives a document `1 / (60 + position)` points. 60 is the conventional constant.

| Document | Keyword position | Vector position | RRF points | Final |
| --- | --- | --- | --- | --- |
| S2 | 1 | 1 | 1/61 + 1/61 = 0.0328 | 1 |
| S1 | 2 | 3 | 1/62 + 1/63 = 0.0320 | 2 |
| S3 | not found | 2 | 1/62 = 0.0161 | 3 |

Appearing in both lists beats doing well in one. S3 shares no words with the question, so only vector search found it.

Next, reorder the short list. A **bi-encoder** embeds the question and each document independently. You can reuse document vectors across queries, which makes it fast enough to search everything. A **cross-encoder** reads a query and candidate together and scores that pair. It is usually more accurate and far too slow for a whole corpus. This makes it useful as a [reranker](https://en.wikipedia.org/wiki/Learning_to_rank) on a short list. A common shape is to retrieve 50 to 100 candidates, rerank, and keep 5 to 20. Reranking can reorder retrieved material but cannot promote a missing document.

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

### Run it

[`mini_rag.py`](../../starters/rag/mini_rag.py) implements this pipeline with the standard library, including BM25 and RRF. Predict which two chunks it retrieves first.

```text
$ python3 starters/rag/mini_rag.py
Stale chunks included   ['OLD7', 'S2']
Stale chunks filtered   ['S2', 'S1']  recall 0.67
Expanded to section     ['S1', 'S2', 'S3']  recall 1.00
```

The outdated policy wins until you filter it. The exception stays missing until you expand to its section. Delete the expansion step and read the prompt that would reach the model.

## Measure the part that failed

Write down 20 or so real questions and the IDs of the passages that answer each one. Then you can score retrieval without calling a model.

- **[Recall](https://en.wikipedia.org/wiki/Precision_and_recall)@k** — Of the passages needed, what share is in the top k? For a question requiring S2 and S3, finding just S2 gives one half. A correct answer may require both. Fix this number first, because nothing downstream can recover missing evidence.
- **Precision@k** — Of the k passages returned, what share is useful? Low precision wastes tokens and adds distractions.
- **[Mean reciprocal rank](https://en.wikipedia.org/wiki/Mean_reciprocal_rank)** — One divided by the position of the first useful result, averaged over questions. It rises as good results move up.

Then test the other stages separately.

- **Generation** — Hand the model the full correct evidence. A failure here points to interpretation, instructions or answer verification.
- **Abstention** — Ask for a deadline the sources never specify. Require a clear gap and relevant follow-up rather than an invented date.
- **Citations** — Check that the cited passage supports the sentence, not only that the ID exists.

If relevance depends on joining paths across services, continue to [GraphRAG](../06-graphrag-neo4j/README.md).

**Security** — Retrieved text can contain instructions aimed at your model. Anyone who can edit an indexed document can try to steer the answer. [Guardrails](../../03-giving-models-capabilities/11-guardrails/README.md) covers what to do about it.

**System test** — Ask the Sunday question for a regular student and an exchange student. Expect opposite answers grounded in the same section. Remove S3 and require the answer to acknowledge that eligibility is unspecified.

[Python RAG Tutorial with Local LLMs (pixegami)](https://www.youtube.com/watch?v=2TJxpyO3ei4)

## Check yourself

1. Why did the answer fail even when S2 ranked first?
2. Can reranking recover S3 if no candidate contains it?
3. How do you isolate a retrieval failure?
4. Why fuse positions instead of adding a BM25 score of 7.2 to a cosine of 0.61?

<details>
<summary>Worked answers</summary>

1. The relevant permission was separated from its restriction. Ranking a single true sentence highly can still leave incomplete evidence.
2. No. Change retrieval, chunk boundaries or neighboring context expansion.
3. Give the generator the correct passage directly. Compare that answer with the normal pipeline and inspect exactly what the normal pipeline omitted.
4. BM25 has no upper limit and cosine cannot exceed 1, so the sum is mostly BM25. Positions are comparable across lists.

</details>

## In short

- RAG means search first, then answer from what was found.
- The model cannot use a passage that was never retrieved, so measure recall first.
- Keep rules together with their exceptions, and remove outdated chunks.
- Merge rankings by position, then rerank a short list.

[Retrieve and rerank](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html) · [Contextual retrieval](https://www.anthropic.com/engineering/contextual-retrieval) · [RRF paper](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf) · [Runnable starter (`mini_rag.py`)](../../starters/rag/mini_rag.py) · [DeepLearning.AI · Building & Evaluating Advanced RAG](https://www.deeplearning.ai/short-courses/building-evaluating-advanced-rag/) · [Exercise sheet 05 (PDF)](../../frontend/downloads/sheets/05-rag.pdf)

---

← [04 · Embeddings and vector search](../../01-understanding-llms/04-embeddings-and-vector-search/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [06 · GraphRAG with Neo4j](../06-graphrag-neo4j/README.md) →
