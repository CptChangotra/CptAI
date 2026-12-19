# Phase 5 challenges · Independent exploration

| Project | What you’ll learn |
| --- | --- |
| 1. Multi-agent investigation benchmark | Decomposition, handoffs and correlated failures |
| 2. Small-model adaptation study | Fine-tuning, LoRA and distillation |
| 3. Local assistant deployment | Quantization, memory and serving |

## 1. Multi-agent investigation benchmark

Compare fixed parallel reads, one agent and a coordinator with two workers on conflicting historical records.

**Acceptance checks**

- [ ] Use a shared total budget for all designs.
- [ ] Record source IDs, effective times and duplicated calls.
- [ ] Show one case where extra agents add no value.

**Stretch** — Remove one worker mid-run and evaluate partial evidence handling.

## 2. Small-model adaptation study

Prepare a labeled support-ticket dataset with fictional services. Compare a prompt baseline against one adaptation strategy. A no-training version can audit teacher labels and estimate adapter size.

**Acceptance checks**

- [ ] Keep related examples in the same split.
- [ ] Report rare-class errors and held-out examples.
- [ ] Separate measured results from projected gains if training was skipped.

**Stretch** — Compare direct supervision with reviewed teacher responses under equal student budgets.

## 3. Local assistant deployment

Serve a model locally for the Phase 1 CLI and benchmark two context or quantization configurations. Use a small authorized corpus.

**Acceptance checks**

- [ ] Record exact model settings and cold and warm timings.
- [ ] Measure peak memory and output quality on the same fixtures.
- [ ] Demonstrate graceful failure under a request or concurrency limit.

**Stretch** — Repeat with a longer context and identify where the bottleneck moves.

[Phase 5](README.md) · [Roadmap](../index.md)
