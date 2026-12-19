# Embeddings and vector search

**Predict first** — A student searches for “I can’t sign up for an exam.” The relevant note says “assessment enrollment unavailable.” Which useful words overlap?

**Need** — Retrieve related material even when queries and documents use different vocabulary.  
**Why it helps** — An [embedding model](https://en.wikipedia.org/wiki/Embedding_(machine_learning)) maps text to coordinates where useful semantic relationships can produce nearby [vectors](https://en.wikipedia.org/wiki/Euclidean_vector).\
**How it works** — Encode documents once, encode each query in a compatible space and rank candidates with a distance or similarity measure.

## Do one search by hand

Use two-dimensional toy vectors. Real embedding dimensions generally have no convenient names. Suppose the query vector is `[1, 0]`. [Cosine similarity](https://en.wikipedia.org/wiki/Cosine_similarity) divides the [dot product](https://en.wikipedia.org/wiki/Dot_product) by both vector lengths.

$$
\operatorname{cos}(q,d)=\frac{q\cdot d}{\lVert q\rVert_2\lVert d\rVert_2}
$$

Here `q` is the query and `d` a nonzero document vector. The numerator sums coordinate-wise products. Each length is the square root of the sum of squared coordinates. Both vectors must have nonzero length.

| Document | Vector | Dot product | Length | Cosine |
| --- | --- | --- | --- | --- |
| A · assessment enrollment | [3, 4] | 3 | 5 | 0.60 |
| B · exam signup | [1, 0] | 1 | 1 | 1.00 |
| C · cafeteria menu | [0, 2] | 0 | 2 | 0.00 |

Raw dot product picks A. Cosine picks B because it removes the effect of length. With [unit-normalized vectors](https://en.wikipedia.org/wiki/Unit_vector), dot product equals cosine. Select the measure your model was trained to use. A similarity of 0.60 is not a 60% probability that a document answers the question.

[Cosine Similarity, Clearly Explained (StatQuest)](https://www.youtube.com/watch?v=e9U0QAFbfLI)

## From three documents to a vector index

1. Store each text chunk alongside its stable ID, source, permissions, version and embedding. Use the model's recommended query and document encoders or prefixes.
2. Start with exact search. For each of N documents, scoring D coordinates takes work proportional to N times D. A small [corpus](https://en.wikipedia.org/wiki/Text_corpus) may need only a [matrix](https://en.wikipedia.org/wiki/Matrix_(mathematics)) and an ID map.
3. For scale, an [approximate nearest-neighbor](https://en.wikipedia.org/wiki/Nearest_neighbor_search) index such as [HNSW](https://en.wikipedia.org/wiki/Hierarchical_navigable_small_world) uses a graph of neighboring vectors to explore promising regions. Searching fewer candidates can save time and miss real neighbors. A [vector database](https://en.wikipedia.org/wiki/Vector_database) can also manage filtering, persistence and updates.
4. Fetch the original text for authorized matches. The vector helps locate evidence. It is a poor replacement for the source text itself.

**Two different meanings of [recall](https://en.wikipedia.org/wiki/Precision_and_recall)** — If exact top three are A, B, C and approximate search returns A, B, D, index recall at three is two thirds. If D is the only document a human labeled useful, that same result found all relevant documents. Index fidelity and task quality answer different questions.

```mermaid
flowchart TD
    accTitle: Document vectors can be reused across queries
    D["Text chunks"] --> E["Document encoder"]
    E --> I[("Vectors and source IDs")]
    Q["Question"] --> V["Query encoder"]
    V --> S["Score eligible candidates"]
    I --> S
    S --> R["Fetch original passages"]
```

[What is a Vector Database? (IBM Technology)](https://www.youtube.com/watch?v=gl1r1XV0SLw)

## When lexical search wins

A paraphrase favors [semantic matching](https://en.wikipedia.org/wiki/Semantic_search). An exact incident ID like `D42` favors identifier lookup. Combine candidates from both systems when queries mix the two. Re-embed old documents or maintain separate indexes when changing incompatible models, even if the dimension count stays the same.

**System test** — Build a tiny corpus containing paraphrases, near-identical IDs and a negated claim. Compare keyword search with exact vector search on the same queries. Inspect the returned texts before adding an approximate index.

```mermaid
flowchart TD
    accTitle: Find an exact ID and related descriptions in the same search
    Q["D42 login failures"] --> L["Look up D42"]
    Q --> V["Find related symptoms"]
    L --> U["Merge by source ID"]
    V --> U
    U --> C["Check dates and claims"]
```

## Check yourself

1. What is the cosine of [1, 0] and [10, 0]?
2. Why might “registration open” retrieve “registration closed”?
3. Why keep an exact baseline?

<details>
<summary>Worked answers</summary>

1. One. The vectors point in the same direction.
2. The topic and vocabulary are very similar. Relevance still requires checking the claim, time and polarity.
3. It separates errors introduced by the approximate index from errors in representation or relevance labeling.

</details>

[Semantic search](https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html) · [Faiss similarity measures](https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances) · [Embedding API](https://docs.ollama.com/api/embed) · [DeepLearning.AI · Vector Databases](https://www.deeplearning.ai/short-courses/vector-databases-embeddings-applications/)

---

← [03 · Prompt and context engineering](../03-prompt-and-context-engineering/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [05 · RAG, chunking and reranking](../../02-giving-models-knowledge/05-rag/README.md) →
