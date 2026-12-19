"""Minimal zero-dependency RAG pipeline (Topic 05).

Demonstrates:
1. Chunking source records with preserved IDs and metadata
2. Hybrid scoring (lexical exact-ID match + cosine similarity over TF vectors)
3. Keeping exceptions alongside the rule they modify before answering
"""

from collections import Counter
import math
import re

TOKEN_RE = re.compile(r"[a-z0-9-]+")

DOCUMENTS = [
    {"id": "S1", "section": "enrollment", "text": "Standard enrollment closes Friday at 23:59 UTC."},
    {"id": "S2", "section": "enrollment", "text": "Late enrollment is available until Monday at 23:59 UTC."},
    {"id": "S3", "section": "enrollment", "text": "The Monday late enrollment exception applies only to exchange students."},
    {"id": "D42", "section": "deploys", "text": "Deployment D42 updated token-store at 09:52 UTC."},
    {"id": "C1", "section": "catalog", "text": "Service registration calls identity, which calls token-store."},
]


def tokenize(text: str) -> list[str]:
    return TOKEN_RE.findall(text.lower())


def cosine_similarity(a: Counter[str], b: Counter[str]) -> float:
    common = set(a) & set(b)
    dot = sum(a[t] * b[t] for t in common)
    norm_a = math.sqrt(sum(v * v for v in a.values()))
    norm_b = math.sqrt(sum(v * v for v in b.values()))
    return dot / (norm_a * norm_b) if norm_a and norm_b else 0.0


def retrieve(query: str, docs: list[dict], top_k: int = 2) -> list[dict]:
    q_tokens = tokenize(query)
    q_vec = Counter(q_tokens)
    scored = []
    for doc in docs:
        d_vec = Counter(tokenize(doc["text"]))
        vec_score = cosine_similarity(q_vec, d_vec)
        id_bonus = 0.5 if doc["id"].lower() in q_tokens else 0.0
        scored.append((vec_score + id_bonus, doc))
    scored.sort(key=lambda pair: pair[0], reverse=True)
    return [doc for _, doc in scored[:top_k]]


def expand_section(hits: list[dict], docs: list[dict]) -> list[dict]:
    """Pull sibling chunks from the same section so exceptions are not dropped."""
    sections = {h["section"] for h in hits}
    seen = set()
    expanded = []
    for doc in docs:
        if doc["section"] in sections and doc["id"] not in seen:
            expanded.append(doc)
            seen.add(doc["id"])
    return expanded


def main() -> None:
    q1 = "Can a regular student submit late enrollment on Sunday?"
    raw_hits = retrieve(q1, DOCUMENTS, top_k=2)
    expanded = expand_section(raw_hits, DOCUMENTS)
    print(f"Query: {q1}")
    print("Top-2 hits:", [d["id"] for d in raw_hits])
    print("After section expansion:", [d["id"] for d in expanded])
    for d in expanded:
        print(f"  [{d['id']}] {d['text']}")
    assert "S3" in {d["id"] for d in expanded}, "Exception chunk S3 must survive expansion!"

    q2 = "What changed in D42?"
    d42_hits = retrieve(q2, DOCUMENTS, top_k=1)
    print(f"\nQuery: {q2}")
    print("Top-1 hit:", d42_hits[0]["id"], "->", d42_hits[0]["text"])
    assert d42_hits[0]["id"] == "D42", "Exact ID boost should retrieve D42 first!"
    print("\nAll checks passed.")


if __name__ == "__main__":
    main()
