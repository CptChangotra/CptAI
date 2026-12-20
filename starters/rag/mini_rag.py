"""Minimal zero-dependency retrieval pipeline (Topic 05).

Demonstrates:
1. Chunks that carry stable IDs, sections and a "superseded" flag
2. Two rankers: BM25 (exact words) and trigram cosine (a toy stand-in for embeddings)
3. Merging their rankings with reciprocal rank fusion (RRF)
4. Measuring evidence recall, and repairing a miss by expanding to the parent section

The script stops at the prompt. Send that prompt to any model to finish the pipeline.
"""

from collections import Counter
import math
import re

CHUNKS = [
    {"id": "S1", "section": "enrollment", "text": "Standard enrollment closes Friday."},
    {"id": "S2", "section": "enrollment", "text": "Late enrollment is available until Monday."},
    {"id": "S3", "section": "enrollment", "text": "This exception applies only to exchange students."},
    {"id": "OLD7", "section": "enrollment-2019", "superseded": True,
     "text": "Late enrollment is open to every regular student on Sunday."},
    {"id": "D42", "section": "deploys", "text": "Change D42 updated token-store at 09:52 UTC."},
    {"id": "D43", "section": "deploys", "text": "Change D43 updated archive at 09:59 UTC."},
    {"id": "M1", "section": "cafeteria", "text": "The cafeteria menu changes every Monday."},
]


def words(text: str) -> list[str]:
    return re.findall(r"[a-z0-9-]+", text.lower())


def bm25(query: str, chunks: list[dict], k1: float = 1.5, b: float = 0.75) -> dict[str, float]:
    """Score exact word overlap. Rare words count more, long chunks count less."""
    docs = {c["id"]: words(c["text"]) for c in chunks}
    average = sum(map(len, docs.values())) / len(docs)
    seen_in = Counter(w for doc in docs.values() for w in set(doc))
    scores = {}
    for doc_id, doc in docs.items():
        counts, score = Counter(doc), 0.0
        for w in set(words(query)) & set(doc):
            rarity = math.log(1 + (len(docs) - seen_in[w] + 0.5) / (seen_in[w] + 0.5))
            tf = counts[w]
            score += rarity * tf * (k1 + 1) / (tf + k1 * (1 - b + b * len(doc) / average))
        scores[doc_id] = score
    return scores


def trigram_cosine(query: str, chunks: list[dict]) -> dict[str, float]:
    """Toy vectors: counts of 3-letter pieces. Matches enroll/enrollment, not synonyms.

    A real embedding model would replace `vector` and nothing else in this function.
    """
    def vector(text: str) -> Counter:
        return Counter(w[i:i + 3] for w in words(text) for i in range(max(1, len(w) - 2)))

    def cosine(a: Counter, b: Counter) -> float:
        dot = sum(a[t] * b[t] for t in a.keys() & b.keys())
        lengths = math.sqrt(sum(v * v for v in a.values()) * sum(v * v for v in b.values()))
        return dot / lengths if lengths else 0.0

    q = vector(query)
    return {c["id"]: cosine(q, vector(c["text"])) for c in chunks}


def rank(scores: dict[str, float]) -> list[str]:
    return sorted((i for i in scores if scores[i] > 0), key=scores.get, reverse=True)


def fuse(rankings: list[list[str]], k: int = 60) -> list[str]:
    """RRF: each list adds 1 / (k + position). Uses positions, so score scales never mix."""
    totals: Counter = Counter()
    for ranking in rankings:
        for position, doc_id in enumerate(ranking, start=1):
            totals[doc_id] += 1 / (k + position)
    return [doc_id for doc_id, _ in totals.most_common()]


def retrieve(query: str, chunks: list[dict], top_k: int) -> list[str]:
    return fuse([rank(bm25(query, chunks)), rank(trigram_cosine(query, chunks))])[:top_k]


def expand_to_section(ids: list[str], chunks: list[dict]) -> list[str]:
    sections = {c["section"] for c in chunks if c["id"] in ids}
    return [c["id"] for c in chunks if c["section"] in sections]


def recall(found: list[str], needed: set[str]) -> float:
    return len(needed & set(found)) / len(needed)


def build_prompt(question: str, ids: list[str], chunks: list[dict]) -> str:
    sources = "\n".join(f"[{c['id']}] {c['text']}" for c in chunks if c["id"] in ids)
    return (
        "Answer using only the sources. Cite source IDs in brackets.\n"
        "If the sources do not settle the question, say what is missing.\n\n"
        f"Sources\n{sources}\n\nQuestion\n{question}"
    )


def main() -> None:
    question = "Is late enrollment open on Sunday for a regular student?"
    needed = {"S1", "S2", "S3"}

    everything = retrieve(question, CHUNKS, top_k=2)
    print("Stale chunks included  ", everything)
    assert everything[0] == "OLD7", "The outdated policy should look like the best match."

    current = [c for c in CHUNKS if not c.get("superseded")]
    hits = retrieve(question, current, top_k=2)
    print(f"Stale chunks filtered   {hits}  recall {recall(hits, needed):.2f}")
    assert "S3" not in hits, "The restriction shares no useful words with the question."

    evidence = expand_to_section(hits, current)
    print(f"Expanded to section     {evidence}  recall {recall(evidence, needed):.2f}")
    assert recall(evidence, needed) == 1.0

    by_id = retrieve("What changed in D42?", current, top_k=1)
    print("Exact identifier        ", by_id)
    assert by_id == ["D42"]

    print("\n--- prompt for the model ---\n" + build_prompt(question, evidence, current))


if __name__ == "__main__":
    main()
