# Fine-tuning, LoRA and distillation

*Last reviewed December 2026. This area changes quickly, so check current vendor docs for version-specific details.*

**Predict first** — The assistant keeps naming yesterday's on-call engineer. Should you train it on every new roster?

**Need** — Change a repeated behavior that good instructions and examples still fail to produce reliably.  
**Why it helps** — Training can transfer a consistent task pattern into model parameters.  
**How it works** — Select examples of the desired behavior, optimize a training objective and evaluate on independent cases.

## Choose the intervention from the failure

| Failure | First experiment | Why |
| --- | --- | --- |
| Outdated on-call roster | Live lookup | The correct fact changes every shift. |
| Invalid [JSON](https://en.wikipedia.org/wiki/JSON) | Constrained output and validation | A schema can express the structure directly. |
| Repeated confusion between two incident categories | Improve labels and prompts, then test [supervised fine-tuning](https://en.wikipedia.org/wiki/Fine-tuning_(deep_learning)) | The decision rule may be stable but hard to express compactly. |
| A large model handles the task well but is expensive | Evaluate a smaller model, then consider [distillation](https://en.wikipedia.org/wiki/Knowledge_distillation) | A narrower capability might transfer to a cheaper student. |

[Is Fine-Tuning Still Needed? LLMs, RAG, & LoRA (IBM Technology)](https://www.youtube.com/watch?v=-W2JdSl1v48)

## Supervised fine-tuning

Suppose your label set is `timeout`, `no_match` and `permission_denied`. For each training input, provide the desired assistant response. The model predicts target [tokens](https://en.wikipedia.org/wiki/Large_language_model#Tokenization), a [loss](https://en.wikipedia.org/wiki/Loss_function) penalizes low probability on the target, and [gradients](https://en.wikipedia.org/wiki/Gradient_descent) update trainable parameters. Over repeated examples, the model can learn the distinction.

Split data by incident or source **before** generating paraphrases. If nearly identical reports appear in training and evaluation, a high score can reflect memorization. Reserve a [validation set](https://en.wikipedia.org/wiki/Training,_validation,_and_test_data_sets) for choosing settings and an untouched test set for the final comparison. Check errors per class and whether general capabilities regressed.

```mermaid
flowchart TD
    accTitle: Split related incidents before generating training variants
    I["Group examples by incident"] --> T["Training incidents"]
    I --> V["Validation incidents"]
    I --> H["Untouched test incidents"]
    T --> A["Generate training variants"]
    A --> F["Fit parameters"]
    F --> C["Choose settings"]
    V --> C
    C --> E["Final comparison"]
    H --> E
```

[Fine-tuning Large Language Models (Shaw Talebi)](https://www.youtube.com/watch?v=eC6Hd1hFvos)

## LoRA by counting parameters

Full fine-tuning updates the original weights. [Low-Rank Adaptation](https://en.wikipedia.org/wiki/LoRA_(machine_learning)) freezes a base [matrix](https://en.wikipedia.org/wiki/Matrix_(mathematics)) and learns a change represented by two smaller matrices. Ignoring the usual scaling factor:

$$
W' = W + BA
$$

For one 4,096 by 4,096 weight matrix W, choose [rank](https://en.wikipedia.org/wiki/Rank_(linear_algebra)) 8. B has 4,096 rows and 8 columns. A has 8 rows and 4,096 columns. Their product has the original shape. Its rank is at most 8.

| Trainable part | Parameters |
| --- | --- |
| Full matrix | 16,777,216 |
| Two rank-8 factors | 32,768 + 32,768 = 65,536 |

That is 256 times fewer trainable parameters **for this matrix**. The frozen base weights and intermediate activations still consume memory. A higher rank allows a wider range of updates and costs more.

```mermaid
flowchart LR
    accTitle: LoRA adds a low-rank update to the frozen path
    X["Input"] --> W["Frozen W"]
    X --> A["A · 4096 to 8"]
    A --> B["B · 8 to 4096"]
    W --> S((" + "))
    B --> S
    S --> O["Output"]
```

[Low-Rank Adaptation (LoRA) Explained (DataMListic)](https://www.youtube.com/watch?v=CNmsM6JGJz0)

## Distillation answers a different question

A teacher model supplies training signals to a student. Classical distillation can use softened probabilities across alternatives. For example, a teacher assigning 0.51 to timeout and 0.49 to unavailable conveys ambiguity that one hard label hides. With text-only access, another approach is training on checked teacher-generated responses. Errors in those responses can transfer too.

LoRA describes **which parameters change**. Distillation describes **where supervision comes from**. You can train a student's LoRA adapter on teacher examples.

**System test** — Compare a prompt-only baseline, an adapted model and, if available, a smaller student on unseen services. Include rare permission failures. Record per-class errors, [latency](https://en.wikipedia.org/wiki/Latency_(engineering)) and cost. Reject a gain in overall accuracy if it comes from silently mapping denied access to no matches.

```mermaid
flowchart TD
    accTitle: Teacher signals guide the student while a held-out set tests it
    Q["Training inputs"] --> T["Teacher"]
    Q --> S["Student"]
    T -->|Soft targets| L["Distillation loss"]
    S -->|Predictions| L
    L -->|Update student only| S
    S --> E["Evaluate trained student"]
    H["Held-out cases"] --> E
```

## Check yourself

1. Would tuning fix the rotating roster?
2. What happens to the two factors if rank doubles?
3. Why split before paraphrasing?

<details>
<summary>Worked answers</summary>

1. It may memorize a snapshot. A current lookup handles future shifts without retraining.
2. Each has twice as many trainable entries. The frozen matrix keeps its shape.
3. Related phrasings of one incident need to stay on the same side of the split to test generalization.

</details>

[Supervised fine-tuning](https://huggingface.co/docs/transformers/en/training) · [LoRA paper](https://arxiv.org/abs/2106.09685) · [Distillation paper](https://arxiv.org/abs/1503.02531) · [DeepLearning.AI · Finetuning Large Language Models](https://www.deeplearning.ai/short-courses/finetuning-large-language-models/)

---

← [18 · Multi-agent architectures](../18-multi-agent-systems/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [20 · Local inference and deployment](../20-local-inference/README.md) →
