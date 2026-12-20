# Phase 5 challenges · Independent exploration

| Project | What you’ll learn |
| --- | --- |
| 1. [Multi-agent](https://en.wikipedia.org/wiki/Multi-agent_system) investigation [benchmark](https://en.wikipedia.org/wiki/Benchmark_(computing)) | Decomposition, handoffs and correlated failures |
| 2. Small-model adaptation study | [Fine-tuning](https://en.wikipedia.org/wiki/Fine-tuning_(deep_learning)), [LoRA](https://en.wikipedia.org/wiki/LoRA_(machine_learning)) and [distillation](https://en.wikipedia.org/wiki/Knowledge_distillation) |
| 3. Local assistant deployment | [Quantization](https://en.wikipedia.org/wiki/Large_language_model#Quantization), memory and serving |

## 1. Multi-agent investigation benchmark

Compare fixed [parallel](https://en.wikipedia.org/wiki/Parallel_computing) reads, one agent and a coordinator with two workers on conflicting historical records.

**First step** — Write the fixtures and the correct answers first. Get the fixed parallel reads working, since the agents have to beat them.

**Acceptance checks**

- [ ] Use a shared total budget for all designs.
- [ ] Record source IDs, effective times and duplicated calls.
- [ ] Show one case where extra agents add no value.

**Stretch** — Remove one worker mid-run and evaluate partial evidence handling.

## 2. Small-model adaptation study

Prepare a labeled support-ticket [dataset](https://en.wikipedia.org/wiki/Data_set) with fictional services. Compare a prompt baseline against one adaptation strategy. A no-training version can audit teacher labels and estimate adapter size.

**First step** — Label 50 tickets, then label them again a day later without looking. Where you disagree with yourself, the rule needs work.

**Acceptance checks**

- [ ] Keep related examples in the same split.
- [ ] Report rare-class errors and held-out examples.
- [ ] Separate measured results from projected gains if training was skipped.

**Stretch** — Compare direct supervision with reviewed teacher responses under equal student budgets.

## 3. Local assistant deployment

Serve a model locally for the Phase 1 [CLI](https://en.wikipedia.org/wiki/Command-line_interface) and benchmark two context or quantization configurations. Use a small authorized corpus.

**First step** — Estimate weights plus cache on paper. Then load the model and compare your estimate with the measured memory.

**Acceptance checks**

- [ ] Record exact model settings and cold and warm timings.
- [ ] Measure peak memory and output quality on the same fixtures.
- [ ] Demonstrate graceful failure under a request or [concurrency](https://en.wikipedia.org/wiki/Concurrent_computing) limit.

**Stretch** — Repeat with a longer context and identify where the bottleneck moves.

[Phase 5](README.md) · [Roadmap](../index.md)
