# Observability and debugging

**Predict first** — The assistant takes eight seconds to respond. Two tool calls each take three seconds. How much time would you save by making both tools twice as fast?

**Need** — Determine where a run spent time and where its behavior first diverged from expectations.  
**Why it helps** — A final answer hides retries, stale inputs, [concurrent](https://en.wikipedia.org/wiki/Concurrent_computing) work and failed lookups.\
**How it works** — Link events for one request into a [trace](https://en.wikipedia.org/wiki/Observability_(software)#Traces), compare it with a known-good run and use aggregate [metrics](https://en.wikipedia.org/wiki/Observability_(software)#Metrics) to check how often the issue occurs.

## What to collect

| Signal | Question | Example |
| --- | --- | --- |
| Metric | How widespread is it? | Fraction of lookups timing out by tool version |
| [Log](https://en.wikipedia.org/wiki/Observability_(software)#Logs) | What happened at a particular moment? | Catalog lookup attempt two returned a [timeout](https://en.wikipedia.org/wiki/Timeout_(computing)) |
| Trace | How did the operations fit together? | One user request containing generation, retrieval and two calls |

A **span** records one operation with start and end times, an identifier, status and useful attributes. A shared trace ID ties spans to one run. Parent IDs describe nesting. Propagate correlation across process boundaries or the downstream catalog request will look unrelated.

[OpenTelemetry SDK Full Break Down (Aspecto)](https://www.youtube.com/watch?v=nIWCmh0pOUM)

[OpenTelemetry: Simplifying Hybrid Cloud Monitoring (IBM Technology)](https://www.youtube.com/watch?v=hLvwoow3XTk)

## Read the timeline

```mermaid
gantt
    accTitle: An eight-second request with two overlapping reads
    dateFormat HH:mm:ss
    axisFormat %S
    tickInterval 1second
    section Run
    Request      :req, 00:00:00, 8s
    section Spans
    Plan         :plan, 00:00:00, 1s
    Graph lookup :graph, after plan, 3s
    Metrics      :metrics, after plan, 3s
    Generate     :gen, after graph metrics, 4s
```

Planning takes one second, the two independent lookups run together for three, and generation takes four. The response takes eight seconds. Adding child durations gives eleven because some work overlaps. The **[critical path](https://en.wikipedia.org/wiki/Critical_path_method)** is the chain of dependencies determining completion time.

Halving both lookups saves 1.5 seconds here. Speeding up just one saves nothing if the other still takes three seconds and both are required. If they were serial within an eight-second request, halving both would save three seconds. Durations without dependencies cannot answer the opening question.

## Trace a wrong answer

The assistant says “no eligible deployment” even though D42 is in the catalog. Compare the first differing field.

| Stage | Good run | Failed run |
| --- | --- | --- |
| Parsed incident time | 10:00 | 10:00 |
| Query end bound | 10:00 | 10:45 |
| Retrieved IDs | D42 | Empty |
| Generated answer | Investigate D42 | No matches |

Inspect how the query was built before tuning the model. The first wrong value is upstream of the empty result. Add a [regression test](https://en.wikipedia.org/wiki/Regression_testing) that varies the investigation clock.

```mermaid
flowchart TD
    accTitle: Compare the first value that differs between runs
    T["Same incident · 10:00"] --> H["Use incident time"]
    T --> N["Use current clock"]
    H --> A["Window ends at 10:00"]
    N --> B["Window ends at 10:45"]
    A --> D["D42 found at 09:52"]
    B --> M["D42 missed"]
```

## Make traces useful without logging everything

Record model and prompt versions, request IDs, tool status, durations, retry counts, token counts and selected source IDs where permitted. Keep high-cardinality IDs in traces instead of metric labels. Restrict access, retention and payload collection. Raw private conversations and credentials do not belong in routine [telemetry](https://en.wikipedia.org/wiki/Telemetry).

Monitor completion rate alongside [latency](https://en.wikipedia.org/wiki/Latency_(engineering)). A system that fails quickly can look faster. Use a latency [percentile](https://en.wikipedia.org/wiki/Percentile) such as p95 to inspect the slow end of the distribution, and keep enough failed traces to explain it.

**System test** — Inject a one-second delay into one of two parallel lookups. Verify that the slow span grows, the sibling stays stable and the parent reflects the new critical path. Then inject a timeout and confirm it remains distinguishable from a successful empty search.

## Check yourself

1. Can child spans sum to more than their parent duration?
2. What identifies the first error in the example?
3. Why might p95 improve while user experience worsens?

<details>
<summary>Worked answers</summary>

1. Yes. Concurrent spans overlap in wall-clock time.
2. The query end bound diverges even though the incident timestamp was parsed correctly.
3. Fast failures or dropping slow requests can lower recorded latency. Compare outcomes, dropped requests and timeouts.

</details>

[OpenTelemetry traces](https://opentelemetry.io/docs/concepts/signals/traces/) · [Observability primer](https://opentelemetry.io/docs/concepts/observability-primer/)

---

← [13 · Evals and regression tests](../13-evals/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [15 · Caching, latency and cost](../15-performance-and-cost/README.md) →
