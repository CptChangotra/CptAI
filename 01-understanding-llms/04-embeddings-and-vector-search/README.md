# Embeddings and vector search

**Predict first** — A student searches for “I can’t sign up for an exam.” The relevant note says “assessment enrollment unavailable.” Which useful words overlap?

**Need** — Retrieve related material even when queries and documents use different vocabulary.  
**Why it helps** — An [embedding model](https://en.wikipedia.org/wiki/Embedding_(machine_learning)) maps text to coordinates where useful semantic relationships can produce nearby [vectors](https://en.wikipedia.org/wiki/Euclidean_vector).  
**How it works** — Encode documents once, encode each query in a compatible space and rank candidates with a distance or similarity measure.

## Text as coordinates

An **embedding** is a fixed-length list of numbers that represents a piece of text. An embedding model is a separate, smaller model. It writes no text. It takes a string and returns, say, 768 numbers.

The numbers are useful because of how the model was trained. It saw many pairs that belong together, such as a question and its answer, and learned to place them close to each other and unrelated texts further apart. “Can't sign up for an exam” and “assessment enrollment unavailable” share no useful words, yet can land near each other.

Nearness then becomes something a computer can sort by. That is all [semantic search](https://en.wikipedia.org/wiki/Semantic_search) is. Embed everything once, embed the question, return the nearest items.

## Do one search by hand

Use two-dimensional toy vectors. Real embedding dimensions generally have no convenient names. Suppose the query vector is `[1, 0]`. [Cosine similarity](https://en.wikipedia.org/wiki/Cosine_similarity) divides the [dot product](https://en.wikipedia.org/wiki/Dot_product) by both vector lengths.

$$
\operatorname{cos}(q,d)=\frac{q\cdot d}{\lVert q\rVert_2\lVert d\rVert_2}
$$

Here `q` is the query and `d` a nonzero document vector. The numerator sums coordinate-wise products. Each length is the square root of the sum of squared coordinates. The result measures the angle between the vectors. 1 means the same direction, 0 a right angle, −1 opposite directions.

| Document | Vector | Dot product | Length | Cosine |
| --- | --- | --- | --- | --- |
| A · assessment enrollment | [3, 4] | 3 | 5 | 0.60 |
| B · exam signup | [1, 0] | 1 | 1 | 1.00 |
| C · cafeteria menu | [0, 2] | 0 | 2 | 0.00 |

Raw dot product picks A. Cosine picks B because it removes the effect of length. With [unit-normalized vectors](https://en.wikipedia.org/wiki/Unit_vector), dot product equals cosine. Select the measure your model was trained to use.

A similarity of 0.60 is not a 60% probability that a document answers the question. Scores are only comparable within one model, and even unrelated texts often score well above zero. Choose any cutoff by looking at real queries.

[Cosine Similarity, Clearly Explained (StatQuest)](https://www.youtube.com/watch?v=e9U0QAFbfLI)

## Now with a real model

Run `ollama pull embeddinggemma` first. The endpoint returns unit-length vectors, so a dot product is enough.

```python
import json, urllib.request

def embed(texts):
    request = urllib.request.Request(
        "http://localhost:11434/api/embed",
        data=json.dumps({"model": "embeddinggemma", "input": texts}).encode(),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=120) as response:
        return json.load(response)["embeddings"]

notes = {
    "N1": "Assessment enrollment unavailable.",
    "N2": "Assessment enrollment is open.",
    "N3": "The cafeteria menu changes on Monday.",
}
vectors = dict(zip(notes, embed(list(notes.values()))))
query = embed(["I can't sign up for an exam."])[0]

scores = {i: sum(a * b for a, b in zip(query, v)) for i, v in vectors.items()}
for note_id in sorted(scores, key=scores.get, reverse=True):
    print(f"{scores[note_id]:.2f}  {note_id}  {notes[note_id]}")
```

Compare the scores of N1 and N2 before you trust the ranking. They state opposite facts in nearly the same words. Embeddings capture topic much better than they capture negation, dates or numbers.

## From three documents to a vector index

1. Split long documents into passages, usually called **chunks**. [Topic 05](../../02-giving-models-knowledge/05-rag/README.md) covers how. Store each chunk alongside its stable ID, source, permissions, version and embedding. Some models expect different prefixes for queries and documents. Check the model's page, because skipping them quietly hurts results.
2. Start with exact search. For each of N documents, scoring D coordinates takes work proportional to N times D. A hundred thousand vectors with 768 dimensions is about 77 million multiplications per query, which a laptop handles quickly using a [matrix](https://en.wikipedia.org/wiki/Matrix_(mathematics)) library such as NumPy.
3. For scale, an [approximate nearest-neighbor](https://en.wikipedia.org/wiki/Nearest_neighbor_search) index such as [HNSW](https://en.wikipedia.org/wiki/Hierarchical_navigable_small_world) uses a graph of neighboring vectors to explore promising regions. Searching fewer candidates can save time and miss real neighbors.
4. Fetch the original text for authorized matches. The vector helps locate evidence. It is a poor replacement for the source text itself.

**Do you need a [vector database](https://en.wikipedia.org/wiki/Vector_database)?** It adds filtering, persistence, updates and approximate search. If you already run a relational database with a vector extension, such as PostgreSQL with pgvector, start there. For size, one million vectors times 768 numbers times 4 bytes is about 3 GB before any index.

**Two different meanings of [recall](https://en.wikipedia.org/wiki/Precision_and_recall)** — Recall is the share of the right items that you found. If exact top three are A, B, C and approximate search returns A, B, D, index recall at three is two thirds. If D is the only document a human labeled useful, that same result found all relevant documents. Index fidelity and task quality answer different questions.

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

**Lexical search** matches words. The standard scoring method is [BM25](https://en.wikipedia.org/wiki/Okapi_BM25), which rewards documents containing the query's words, gives rare words more weight and corrects for document length. Most search engines ship with it.

A paraphrase favors semantic matching. An exact incident ID like `D42` favors identifier lookup. To an embedding model, D42 and D43 look almost the same. Combine candidates from both systems when queries mix the two. This is called **hybrid search**.

Vectors from different models live in unrelated spaces, even if the dimension count is the same. When you change models, re-embed everything or keep separate indexes.

**System test** — Build a tiny [corpus](https://en.wikipedia.org/wiki/Text_corpus) containing paraphrases, near-identical IDs and a negated claim. Compare keyword search with exact vector search on the same queries. Inspect the returned texts before adding an approximate index.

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
4. You switch embedding models and only embed new documents with the new one. What breaks?

<details>
<summary>Worked answers</summary>

1. One. The vectors point in the same direction.
2. The topic and vocabulary are very similar. Relevance still requires checking the claim, time and polarity.
3. It separates errors introduced by the approximate index from errors in representation or relevance labeling.
4. Queries encoded by the new model are compared with old vectors from an unrelated space. Those scores are meaningless, yet nothing raises an error. Old documents simply rank badly.

</details>

## In short

- An embedding turns text into numbers so that related texts end up close together.
- Close means similar topic. It does not mean true, current or relevant.
- Use word search for exact IDs, vector search for paraphrases, and both for mixed questions.
- Start with exact search. Add an approximate index when size demands it.

[Semantic search](https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html) · [Faiss similarity measures](https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances) · [Embedding API](https://docs.ollama.com/api/embed) · [MTEB leaderboard](https://huggingface.co/spaces/mteb/leaderboard) · [DeepLearning.AI · Vector Databases](https://www.deeplearning.ai/short-courses/vector-databases-embeddings-applications/) · [Exercise sheet 04 (PDF)](../../frontend/downloads/sheets/04-embeddings-and-vector-search.pdf)

---

← [03 · Prompt and context engineering](../03-prompt-and-context-engineering/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [05 · RAG, chunking and reranking](../../02-giving-models-knowledge/05-rag/README.md) →
