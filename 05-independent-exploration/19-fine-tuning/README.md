# Fine-tuning, LoRA and distillation

*Last reviewed December 2026. This area changes quickly, so check current vendor docs for version-specific details.*

**Predict first** — The assistant keeps naming yesterday's on-call engineer. Should you train it on every new roster?

**Need** — Change a repeated behavior that good instructions and examples still fail to produce reliably.  
**Why it helps** — Training can transfer a consistent task pattern into model parameters.  
**How it works** — Collect examples of the behavior you want, adjust the weights until the model reproduces them and test on cases it has never seen.

**Fine-tuning** continues training an existing model on your own examples, which changes its weights. Newcomers often reach for it first, to teach a model their documents. It is a poor fit for that. Facts learned this way are hard to update, cannot be cited and may be recalled incorrectly. Use [RAG](../../02-giving-models-knowledge/05-rag/README.md) for what the model should **know** and consider fine-tuning for how it should **behave**.

Try things in order of cost. Improve the prompt, add examples, add retrieval or tools, try a stronger model, and fine-tune only after that. You need the eval suite from [Topic 13](../../04-reliable-systems/13-evals/README.md) either way, because without it you cannot tell whether training helped.

## Choose the intervention from the failure

| Failure | First experiment | Why |
| --- | --- | --- |
| Outdated on-call roster | Live lookup | The correct fact changes every shift. |
| Invalid [JSON](https://en.wikipedia.org/wiki/JSON) | Constrained output and validation | A schema can express the structure directly. |
| Repeated confusion between two incident categories | Improve labels and prompts, then test [supervised fine-tuning](https://en.wikipedia.org/wiki/Fine-tuning_(deep_learning)) | The decision rule may be stable but hard to express compactly. |
| A large model handles the task well but is expensive | Evaluate a smaller model, then consider [distillation](https://en.wikipedia.org/wiki/Knowledge_distillation) | A narrower capability might transfer to a cheaper student. |

[Is Fine-Tuning Still Needed? LLMs, RAG, & LoRA (IBM Technology)](https://www.youtube.com/watch?v=-W2JdSl1v48)

## Supervised fine-tuning

Suppose your label set is `timeout`, `no_match` and `permission_denied`. For each training input, provide the desired assistant response. The model predicts each [token](https://en.wikipedia.org/wiki/Large_language_model#Tokenization) of that response. The [loss](https://en.wikipedia.org/wiki/Loss_function) is a number that gets larger the less probability it gave to the right token. [Gradients](https://en.wikipedia.org/wiki/Gradient_descent) say in which direction to nudge each weight to make the loss smaller. Repeat over many examples and the model learns the distinction.

Training data is usually a file with one conversation per line. Exact field names depend on the tool.

```json
{"messages": [{"role": "user", "content": "504 from catalog after 30 s"}, {"role": "assistant", "content": "timeout"}]}
{"messages": [{"role": "user", "content": "200 from catalog, zero rows"}, {"role": "assistant", "content": "no_match"}]}
{"messages": [{"role": "user", "content": "403 from catalog"}, {"role": "assistant", "content": "permission_denied"}]}
```

Quality beats quantity. A few hundred consistent, reviewed examples can shift a narrow behavior. The model learns your labeling mistakes just as faithfully. If two people label the same input differently, settle the rule before training on it.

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

That is 256 times fewer trainable parameters **for this matrix**. The frozen weights still take up memory, and so do the intermediate results of the calculation. The rank sets how complex the change can be. A higher rank can learn more and costs more.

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

**[QLoRA](https://arxiv.org/abs/2305.14314)** goes a step further and stores the frozen base weights in four bits, so larger models fit on one GPU. After training you can merge the update into the weights or keep it as a small separate file, called an **adapter**, and swap adapters on a shared base.

## Other ways to supply the signal

| Method | Each training example is | Suits |
| --- | --- | --- |
| Supervised fine-tuning | An input and the ideal output | Formats, labels, tone |
| Preference tuning, such as [DPO](https://arxiv.org/abs/2305.18290) | An input with a better and a worse output | Qualities that are easier to compare than to write |
| Reinforcement learning, where the model tries, gets a score and is nudged toward what scored well | An input and a program or model that scores the output | Tasks with checkable results. The model will exploit any gap in the scoring. |

LoRA can be combined with any of these.

## Distillation answers a different question

A large model, the **teacher**, produces training material for a smaller one, the **student**. In the classic form the student learns from the teacher's probabilities. A teacher that gives 0.51 to timeout and 0.49 to unavailable shows that the case is close, which the single label “timeout” would hide. If you can only see the teacher's text, train on its answers after checking them. Errors in those responses can transfer too.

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

## In short

- Use retrieval for what the model should know, fine-tuning for how it should behave.
- Try prompts, examples, tools and a stronger model first.
- Keep related examples on the same side of the split.
- LoRA trains small added matrices. Distillation learns from a larger model.

[Supervised fine-tuning](https://huggingface.co/docs/transformers/en/training) · [LoRA paper](https://arxiv.org/abs/2106.09685) · [Distillation paper](https://arxiv.org/abs/1503.02531) · [DeepLearning.AI · Finetuning Large Language Models](https://www.deeplearning.ai/short-courses/finetuning-large-language-models/) · [Exercise sheet 19 (PDF)](../../frontend/downloads/sheets/19-fine-tuning.pdf)

---

← [18 · Multi-agent architectures](../18-multi-agent-systems/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [20 · Local inference and deployment](../20-local-inference/README.md) →
