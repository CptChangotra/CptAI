# LLM fundamentals

**Predict first** — A model confidently names the owner of a service you invented five minutes ago. What information could it possibly be using?

**Need** — Understand what a model call can infer from its inputs before trusting its answer.  
**Why it helps** — The same mechanism that writes convincing prose can complete a missing fact with a plausible guess.  
**How it works** — A [language model](https://en.wikipedia.org/wiki/Language_model) repeatedly scores possible next [tokens](https://en.wikipedia.org/wiki/Large_language_model#Tokenization), selects one and conditions the next prediction on the expanded sequence.

## The whole idea in one function

Strip away the chat window and a [large language model (LLM)](https://en.wikipedia.org/wiki/Large_language_model) is a function. It takes a list of integers and returns one probability for every entry in a fixed vocabulary.

```text
f([token IDs so far])  ->  [one probability per vocabulary entry]
```

Generating text means calling that function in a loop. Pick a token, append it, call again.

```text
"The capital of France is"          -> " Paris"  picked
"The capital of France is Paris"    -> "."       picked
"The capital of France is Paris."   -> <stop>    picked
```

A **token** is a chunk of text with an integer ID. Common words are often one token. Rare words, names and code split into several. English averages somewhere around three to four characters per token, but the split depends on the **tokenizer**, the component that converts text to IDs and back. You pay per token, limits are counted in tokens, and the model sees IDs rather than letters. That last point is why counting the letters in a word is harder for it than it looks.

The function itself is a fixed formula with billions of learned numbers inside, called **parameters** or **weights**. There is no table of facts to look up and no record of where a fact came from. This explains the opening question. The model has seen many sentences shaped like “The team responsible for X is Y”, so it can always produce a likely Y. A fluent, unsupported answer is called a **[hallucination](https://en.wikipedia.org/wiki/Hallucination_(artificial_intelligence))**, and it comes from the same process as a correct one.

## Why plausible answers vary

Suppose the [prompt](https://en.wikipedia.org/wiki/Prompt_engineering), meaning the text you send, ends with “The team responsible for token-store is”. Imagine a toy vocabulary with three possible next tokens. The model first produces a raw score for each, called a **[logit](https://en.wikipedia.org/wiki/Softmax_function#Neural_networks)**. [Softmax](https://en.wikipedia.org/wiki/Softmax_function) turns the scores into a [probability distribution](https://en.wikipedia.org/wiki/Probability_distribution).

| Token | Logit | Probability | Cumulative, highest first |
| --- | --- | --- | --- |
| Platform | 2.0 | 0.55 | 0.55 |
| Identity | 1.4 | 0.30 | 0.85 |
| Unknown | 0.7 | 0.15 | 1.00 |

Choosing a token from that table is called **decoding**. You control it, not the model.

- **[Greedy decoding](https://en.wikipedia.org/wiki/Greedy_algorithm)** always takes the top entry, Platform.
- **[Sampling](https://en.wikipedia.org/wiki/Categorical_distribution)** draws at random according to the probabilities. Run it twice and you can get two answers.
- **[Temperature](https://en.wikipedia.org/wiki/Softmax_function#Definition)** divides the logits by a positive number before softmax. Below 1 the distribution sharpens, above 1 it flattens. Zero is usually handled as greedy.
- **[Top-p](https://en.wikipedia.org/wiki/Top-p_sampling)** keeps the smallest highest-ranked set covering at least a share p of the probability and drops the rest. At 0.8, Platform and Identity survive. After rescaling, Platform has 0.55 / 0.85, about 65%.

All of that fits in a few lines you can run.

```python
import math

def decode_table(logits, temperature=1.0, top_p=1.0):
    weights = {t: math.exp(x / temperature) for t, x in logits.items()}
    total = sum(weights.values())
    kept, mass = {}, 0.0
    for token in sorted(weights, key=weights.get, reverse=True):
        kept[token] = weights[token] / total
        mass += kept[token]
        if mass >= top_p:
            break
    return {t: round(p / mass, 2) for t, p in kept.items()}

logits = {"Platform": 2.0, "Identity": 1.4, "Unknown": 0.7}
print(decode_table(logits))
# {'Platform': 0.55, 'Identity': 0.3, 'Unknown': 0.15}
print(decode_table(logits, top_p=0.8))
# {'Platform': 0.65, 'Identity': 0.35}
print(decode_table(logits, temperature=0.5))
# {'Platform': 0.73, 'Identity': 0.22, 'Unknown': 0.05}
```

No setting adds an ownership record. Lower temperature makes the same guess more often. A high next-token probability measures preference for that continuation, not confidence grounded in your catalog.

**In practice** — Temperature zero does not promise identical output, because serving hardware and batching can introduce small numeric differences. Some hosted models no longer accept temperature or top-p at all. Design for variation instead of trying to switch it off.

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

[Intro to Large Language Models (Andrej Karpathy)](https://www.youtube.com/watch?v=zjkBMFhNj_g)

## Where the behavior comes from

**[Training](https://en.wikipedia.org/wiki/Large_language_model#Training)** sets the weights. **[Inference](https://en.wikipedia.org/wiki/Large_language_model#Inference)** uses them. As an AI engineer you spend nearly all your time on inference, but three training stages explain most of what you will observe.

| Stage | What happens | What you notice later |
| --- | --- | --- |
| Pretraining | Predict the next token across a huge text collection. Adjust the weights to reduce the error. | Broad knowledge that stops at a **cutoff date**, and nothing about your private data. |
| Instruction tuning | Train on example conversations and on [feedback about which answers are better](https://en.wikipedia.org/wiki/Reinforcement_learning_from_human_feedback). | It answers questions instead of continuing them. It may also agree too easily. |
| Reasoning training | Reward correct final answers on tasks such as math and code. | **[Reasoning models](https://en.wikipedia.org/wiki/Reasoning_model)** write out intermediate tokens before answering. Hard problems improve. Latency and output cost rise. |

A reasoning model still runs the same next-token loop. It spends more of it working before it commits to an answer. Reasoning tokens are typically billed as output even when the provider hides them.

Chatting does not change the weights. If you correct the model, the correction sits in the text of this conversation and nowhere else. A new conversation starts without it.

## Look inside one prediction

You can build good applications without this section. It helps later with caching, local inference and fine-tuning. Nearly all current LLMs use a [decoder-only transformer](https://en.wikipedia.org/wiki/Transformer_(deep_learning)), which computes one prediction like this.

1. **Tokenize.** Split text into tokens and map them to IDs.
2. **Represent.** Replace each ID with a learned [vector](https://en.wikipedia.org/wiki/Euclidean_vector), a list of hundreds or thousands of numbers. Add information about position, because “dog bites man” and “man bites dog” contain the same tokens.
3. **Mix context.** In [self-attention](https://en.wikipedia.org/wiki/Attention_(machine_learning)#Self-attention), each position gathers information from earlier ones. Think of a soft dictionary lookup. A position emits a **query** (what am I looking for?). Every visible position offers a **key** (what do I contain?) and a **value** (what do I pass on?). Instead of returning one exact match, attention returns a blend of all values, weighted by how well each key fits the query. For “The trophy did not fit because it was too big”, the position for “it” can draw heavily from “trophy”.
4. **Transform.** A small [feed-forward network](https://en.wikipedia.org/wiki/Feedforward_neural_network) processes each position separately. Steps 3 and 4 form one **layer**. A model stacks dozens of them.
5. **Score.** The final position's vector becomes one logit per vocabulary entry. Then you decode.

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

Positions can only look backwards. The [causal mask](https://en.wikipedia.org/wiki/Attention_(machine_learning)#Masking) enforces this, since the future tokens do not exist yet during generation. The two addition nodes are [residual connections](https://en.wikipedia.org/wiki/Residual_neural_network#Residual_connection). Each step adds an update to its input instead of replacing it, which makes deep stacks trainable. The diagram omits [normalization](https://en.wikipedia.org/wiki/Normalization_(machine_learning)#Layer_normalization).

One consequence matters in Topic 15. Earlier positions never depend on later ones, so their keys and values can be stored and reused while generating. That store is the **KV cache**.

[Transformers, the tech behind LLMs (3Blue1Brown)](https://www.youtube.com/watch?v=wjZofJX0v4M)

[Attention in transformers, step-by-step (3Blue1Brown)](https://www.youtube.com/watch?v=eMlx5fFNoYc)

## The context budget

The **context window** is the maximum number of tokens one call can handle. Instructions, conversation history, documents and tool descriptions all share it, and for most models the generated reply does too.

For a hypothetical shared 8,192-token limit, reserving 1,024 for the reply and spending 1,168 on instructions, tool descriptions and history leaves 6,000 for evidence. Count tokens with the model's own tokenizer or the provider's counting endpoint.

Many current models accept hundreds of thousands of tokens. Fitting is not the same as being used well. Models can [miss facts placed in the middle of long inputs](https://arxiv.org/abs/2307.03172), and every token costs money and time. [Topic 03](../03-prompt-and-context-engineering/README.md) is about choosing what goes in.

**System test** — Use a fictional service with no known owner. Compare an empty catalog, a catalog naming Team A and an otherwise identical one naming Team B. Require “unknown”, A and B respectively. If the answer never changes, inspect which evidence reaches generation.

## Check yourself

1. What changes during an ordinary chat turn?
2. Which tokens survive top-p of 0.5 in the toy example?
3. Can greedy decoding guarantee the right team?
4. A model with a January cutoff answers a question about a March release. What are the possible sources of its answer?

<details>
<summary>Worked answers</summary>

1. The input sequence and generated tokens change. The trained parameters normally stay fixed.
2. Platform alone. Its 0.55 probability already covers the threshold.
3. No. It selects the highest scoring continuation even if all the available evidence is wrong or missing.
4. Either text supplied in this call, such as your prompt, a search result or a tool result, or a plausible guess. Its weights hold nothing about the release. Ask for the source and check which one it was.

</details>

## In short

- A model predicts one token at a time from the tokens it has been given.
- It has no table of facts. A fluent answer can be unsupported.
- Temperature and top-p change how a token is chosen, not what the model knows.
- Chatting does not change the weights. The context window limits what one call can see.

[Transformer fundamentals](https://huggingface.co/learn/llm-course/en/chapter1/4) · [Tokenization](https://huggingface.co/docs/transformers/en/tokenizer_summary) · [Generation settings](https://huggingface.co/docs/transformers/en/main_classes/text_generation) · [Exercise sheet 01 (PDF)](../../frontend/downloads/sheets/01-llm-fundamentals.pdf)

---

[Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [02 · LLM APIs, structured outputs and tool calls](../02-llm-apis/README.md) →
