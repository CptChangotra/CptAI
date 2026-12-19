# LLM fundamentals

**Predict first** — A model confidently names the owner of a service you invented five minutes ago. What information could it possibly be using?

**Need** — Understand what a model call can infer from its inputs before trusting its answer.  
**Why it helps** — The same mechanism that writes convincing prose can complete a missing fact with a plausible guess.  
**How it works** — A [language model](https://en.wikipedia.org/wiki/Language_model) repeatedly scores possible next [tokens](https://en.wikipedia.org/wiki/Large_language_model#Tokenization), selects one and conditions the next prediction on the expanded sequence.

## Follow one prediction

Suppose the [prompt](https://en.wikipedia.org/wiki/Prompt_engineering) ends with “The team responsible for token-store is”. A simplified [decoder-only transformer](https://en.wikipedia.org/wiki/Transformer_(deep_learning)) does the following.

1. **Tokenize.** Split text into units from a learned vocabulary and map them to integer IDs. One token can represent a word, part of a word or punctuation. Splits depend on the tokenizer, including how it handles whitespace.
2. **Represent.** Look up a [vector](https://en.wikipedia.org/wiki/Euclidean_vector) for each ID and incorporate position information. Identical words at different positions can play different roles.
3. **Mix context.** In [causal self-attention](https://en.wikipedia.org/wiki/Attention_(machine_learning)#Self-attention), each position forms a query, scores keys from visible positions and uses those scores to combine their value vectors. A [causal mask](https://en.wikipedia.org/wiki/Attention_(machine_learning)#Masking) prevents looking ahead. [Feed-forward layers](https://en.wikipedia.org/wiki/Feedforward_neural_network) transform each position's representation. Repeat across layers.
4. **Score.** Project the final position's representation to one score per vocabulary token. These raw scores are **[logits](https://en.wikipedia.org/wiki/Softmax_function#Neural_networks)**. [Softmax](https://en.wikipedia.org/wiki/Softmax_function) turns them into a [probability distribution](https://en.wikipedia.org/wiki/Probability_distribution).
5. **Decode.** Choose a token, append it and predict again until a stopping rule applies. A complete answer usually takes many such steps.

```mermaid
flowchart TD
    accTitle: One pass through a decoder layer, with residual connections
    X["Token vectors + position information"] --> A["Masked self-attention"]
    X --> R((" + "))
    A --> R
    R --> F["Feed-forward network"]
    R --> S((" + "))
    F --> S
    S --> N["Next layer or output projection"]
```

The two addition nodes carry the input of each sublayer around it. These [residual connections](https://en.wikipedia.org/wiki/Residual_neural_network#Residual_connection) let a sublayer contribute an update. The diagram omits [normalization](https://en.wikipedia.org/wiki/Normalization_(machine_learning)#Layer_normalization) and shows a single layer.

At **[training](https://en.wikipedia.org/wiki/Large_language_model#Training)** time, the known next tokens provide targets. The training algorithm adjusts weights to reduce prediction error. At **[inference](https://en.wikipedia.org/wiki/Large_language_model#Inference)** time, ordinary generation uses existing weights. A correction in the prompt changes this run's context. Future requests need access to that correction to benefit from it.

[Transformers, the tech behind LLMs (3Blue1Brown)](https://www.youtube.com/watch?v=wjZofJX0v4M)

[Attention in transformers, step-by-step (3Blue1Brown)](https://www.youtube.com/watch?v=eMlx5fFNoYc)

## Why plausible answers vary

Imagine only three possible next tokens in a toy vocabulary. The probabilities are illustrative.

| Token | Probability | Cumulative, highest first |
| --- | --- | --- |
| Platform | 0.55 | 0.55 |
| Identity | 0.30 | 0.85 |
| Unknown | 0.15 | 1.00 |

**[Greedy decoding](https://en.wikipedia.org/wiki/Greedy_algorithm)** takes Platform. **[Sampling](https://en.wikipedia.org/wiki/Categorical_distribution)** draws from the distribution. With **[top-p](https://en.wikipedia.org/wiki/Top-p_sampling)** at 0.8, retain the smallest highest-ranked set covering at least 0.8 of the mass. Platform and Identity qualify. After renormalizing, Platform has probability 0.55 / 0.85, about 65%.

**[Temperature](https://en.wikipedia.org/wiki/Softmax_function#Definition)** divides logits by a positive value before softmax. Below 1 the distribution sharpens, above 1 it flattens. A setting of zero is commonly handled as a special greedy mode. Lower variability cannot supply a missing ownership record. Even a high next-token probability measures preference for that continuation, not confidence grounded in the catalog.

```mermaid
flowchart TD
    accTitle: Each new token changes the next prediction
    P["Prompt tokens"] --> L["Compute next-token logits"]
    L --> D["Choose one token"]
    D --> Q{"Stop token or limit?"}
    Q -->|Yes| O["Return the completion"]
    Q -->|No| C["Include the token in context"]
    C --> L
```

## The context budget

For a hypothetical shared 8,192-token limit, reserving 1,024 for the reply and spending 1,168 on instructions, tool descriptions and history leaves 6,000 for evidence. Count tokens with the relevant tokenizer. A long document can crowd out the fact that matters.

**System test** — Use a fictional service with no known owner. Compare an empty catalog, a catalog naming Team A and an otherwise identical one naming Team B. Require “unknown”, A and B respectively. If the answer never changes, inspect which evidence reaches generation.

[Intro to Large Language Models (Andrej Karpathy)](https://www.youtube.com/watch?v=zjkBMFhNj_g)

## Check yourself

1. What changes during an ordinary chat turn?
2. Which tokens survive top-p of 0.5 in the toy example?
3. Can greedy decoding guarantee the right team?

<details>
<summary>Worked answers</summary>

1. The input sequence and generated tokens change. The trained parameters normally stay fixed.
2. Platform alone. Its 0.55 probability already covers the threshold.
3. No. It selects the highest scoring continuation even if all the available evidence is wrong or missing.

</details>

[Transformer fundamentals](https://huggingface.co/learn/llm-course/en/chapter1/4) · [Tokenization](https://huggingface.co/docs/transformers/en/tokenizer_summary) · [Generation settings](https://huggingface.co/docs/transformers/en/main_classes/text_generation)

---

[Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [02 · LLM APIs, structured outputs and tool calls](../02-llm-apis/README.md) →
