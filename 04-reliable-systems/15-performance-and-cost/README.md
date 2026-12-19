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

## What exactly are you caching?

| Cached object | Work avoided | What can invalidate reuse? |
| --- | --- | --- |
| Document [embedding](https://en.wikipedia.org/wiki/Embedding_(machine_learning)) | Re-encoding unchanged chunks | Changed content, preprocessing or embedding model |
| Retrieval result | Repeating a search | New index, incident window, filters or access scope |
| Prompt prefix computation | Processing shared input again | Changed prefix, model or provider cache conditions |
| Final answer | Entire generation | Any difference in relevant evidence, instructions or permissions |

A model's **[KV cache](https://en.wikipedia.org/wiki/Attention_(machine_learning)#KV_cache)** holds attention keys and values for prior tokens so decoding can reuse work. Some serving systems reuse an identical prefix across requests. The model still generates a continuation. A cached final answer skips that step entirely.

For a historical lookup, use the canonical service, incident time, search policy, catalog version and authorized scope to decide if retrieval can be reused. Two users typing identical questions may have different access. Revalidate permission before returning cached material. [Time-to-live](https://en.wikipedia.org/wiki/Time_to_live) limits age but does not detect an immediate permission change.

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

[KV cache strategies](https://huggingface.co/docs/transformers/en/kv_cache) · [Provider example of prefix caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching) · [Tracing](../14-observability/README.md) · [DeepLearning.AI · Efficiently Serving LLMs](https://www.deeplearning.ai/short-courses/efficiently-serving-llms/)

---

← [14 · Observability and debugging](../14-observability/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [16 · Agent best practices](../16-agent-best-practices/README.md) →
