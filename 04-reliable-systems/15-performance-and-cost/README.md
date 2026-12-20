# Caching, latency and cost

**Predict first** — A smaller model halves your bill per attempt. Its answers fail twice as often. Did you save money per solved task?

**Need** — Deliver useful results within a time and resource budget.  
**Why it helps** — Total cost includes failed runs and retries. User-visible time depends on the slowest required sequence of work.  
**How it works** — Measure a baseline, identify the expensive step, change one variable and compare on the same quality checks.

## Work out the bill

Suppose a fictional endpoint charges €2 per million input [tokens](https://en.wikipedia.org/wiki/Large_language_model#Tokenization) and €8 per million output tokens. A request uses 4,000 input and 500 output tokens.

- Input costs €0.008. Multiply 4,000 by 2 and divide by one million.
- Output costs €0.004. Multiply 500 by 8 and divide by one million.
- Total per attempt is €0.012 before external tools.

A hundred attempts with 90 successes cost €1.20, about €0.0133 per success. A smaller model at €0.006 with 80 successes costs €0.0075 per success. It saves money but leaves twice as many tasks unresolved. With just 40 successes it costs €0.015 per success. “Twice the failure rate” alone cannot answer the question without the starting rate.

Count all attempts used to solve each task. If you retry failures, include those costs and count the final solved tasks once.

### Why agent loops get expensive

Because the model is stateless, each turn resends everything so far. Suppose an agent starts with 2,000 tokens and every turn adds 500.

| Turn | Input tokens on this call | Total input billed so far |
| --- | --- | --- |
| 1 | 2,000 | 2,000 |
| 2 | 2,500 | 4,500 |
| 5 | 4,000 | 15,000 |
| 10 | 6,500 | 42,500 |

The final context holds 6,500 tokens and you paid for 42,500. With a constant addition per turn, total input grows with the square of the number of turns. Doubling the turns costs far more than double.

Two habits help. Return short tool results, because each one is paid for again on every later turn. And reuse the unchanged beginning of the prompt through caching.

**Other levers** — Send easy requests to a smaller model and escalate the hard ones. Use a provider's batch option, usually cheaper, for work nobody is waiting on. Cap output length and reasoning effort. Output tokens normally cost several times as much as input tokens.

## What exactly are you caching?

| Cached object | Work avoided | What can invalidate reuse? |
| --- | --- | --- |
| Document [embedding](https://en.wikipedia.org/wiki/Embedding_(machine_learning)) | Re-encoding unchanged chunks | Changed content, preprocessing or embedding model |
| Retrieval result | Repeating a search | New index, incident window, filters or access scope |
| Prompt prefix computation | Processing shared input again | Changed prefix, model or provider cache conditions |
| Final answer | Entire generation | Any difference in relevant evidence, instructions or permissions |

A model's **[KV cache](https://en.wikipedia.org/wiki/Attention_(machine_learning)#KV_cache)** holds attention keys and values for prior tokens so decoding can reuse work. Some serving systems reuse an identical prefix across requests. The model still generates a continuation. A cached final answer skips that step entirely.

### Make the prefix reusable

Reuse works from the first token up to the first difference. One changed character near the top makes everything after it new.

```text
Breaks the cache                      Keeps the cache
  Today is 2026-10-12 10:04:31          Instructions
  Instructions                          Tool descriptions
  Tool descriptions                     Reference document
  Conversation                          Conversation
                                        Today is 2026-10-12 10:04:31
```

In the ten-turn example, 36,000 of the 42,500 input tokens repeat a prefix the provider has already processed. If cached input costs a tenth of the normal price, the whole run costs as much as 10,100 ordinary input tokens. Real prices, minimum lengths, lifetimes and surcharges for writing to the cache vary. Compare [Anthropic's](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) and [OpenAI's](https://developers.openai.com/api/docs/guides/prompt-caching) documentation, and check the cached token count in the response. A cache that silently stopped matching looks like nothing except a larger bill.

For a historical lookup, reuse a result only if the service ID, incident time, search settings, catalog version and the user's access rights are all the same. Two users typing identical questions may have different access. Check permission again before returning cached material. [Time-to-live](https://en.wikipedia.org/wiki/Time_to_live) deletes entries after a set time but does not notice that a permission changed a minute ago.

```mermaid
flowchart TD
    accTitle: Answer caching and prefix caching avoid different work
    Q{"Authorized, fresh answer cached?"}
    Q -->|Yes| R["Return cached answer"]
    Q -->|No| P{"Reusable prompt prefix?"}
    P -->|Yes| S["Process new suffix"]
    P -->|No| F["Process full prompt"]
    S --> G["Generate new answer"]
    F --> G
    G --> V["Verify before returning"]
```

[LLaMA explained: KV-Cache, RoPE, GQA (Umar Jamil)](https://www.youtube.com/watch?v=Mn_9W1nCFLo)

## Diagnose latency

Generation has two phases. **Prefill** processes the whole input, mostly in parallel, and ends with the first token. **Decode** then produces one token at a time. Long inputs slow the first phase, long outputs the second. The usual measure for the first is **time to first token (TTFT)**.

- **Slow first token** — Inspect queueing, cold model loading, retrieval and processing long inputs. Reduce irrelevant context or reuse eligible prefixes.
- **Fast first token, long wait to finish** — Measure output length and decoding rate. Ask for the shortest answer that still satisfies the task.
- **Many calls** — [Parallelize](https://en.wikipedia.org/wiki/Parallel_computing) independent reads. Keep dependent steps ordered. Remove decisions with a fixed result.

[Streaming](https://en.wikipedia.org/wiki/Streaming_data) can make the first useful text arrive sooner while total generation time stays similar. Compare first-token and end-to-end times separately, with warm and cold runs labeled.

**System test** — Repeat an identical query, then change only the catalog version, then only the user's access. Verify when cached answers are reused and inspect the actual returned IDs. Compare [latency](https://en.wikipedia.org/wiki/Latency_(engineering)), total spend and answer quality against a no-cache run.

## Check yourself

1. Why might caching only the query text be unsafe?
2. Does a prefix cache return an old generated answer?
3. A €6 batch solves 30 tasks and a €9 batch solves 60. Which is cheaper per success?

<details>
<summary>Worked answers</summary>

1. A different user or updated source can require a different answer even for identical words.
2. No. It reuses input computation. Generation still runs.
3. The second. €0.15 per solve beats €0.20. Check the same task mix and quality criteria before comparing.

</details>

## In short

- Compare cost per solved task, not per call.
- Agents resend their history, so long runs get expensive quickly.
- Put stable text first so the beginning of the prompt can be reused.
- Before reusing an answer, check that the data and the user's access are the same.

[KV cache strategies](https://huggingface.co/docs/transformers/en/kv_cache) · [Tracing](../14-observability/README.md) · [DeepLearning.AI · Efficiently Serving LLMs](https://www.deeplearning.ai/short-courses/efficiently-serving-llms/) · [Exercise sheet 15 (PDF)](../../frontend/downloads/sheets/15-performance-and-cost.pdf)

---

← [14 · Observability and debugging](../14-observability/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [16 · Agent best practices](../16-agent-best-practices/README.md) →
