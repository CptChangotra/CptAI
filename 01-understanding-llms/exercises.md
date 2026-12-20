# Phase 1 exercises · Understanding LLMs

## 1. Decode by hand

A toy model assigns next-token probabilities A 0.48, B 0.32, C 0.15 and D 0.05. Compute the retained set for [top-p](https://en.wikipedia.org/wiki/Top-p_sampling) 0.75. Renormalize it. Repeat for 0.95 and explain whether A must be generated.

<details>
<summary>Check your reasoning</summary>

At 0.75 retain A and B. Their mass is 0.80, giving 0.60 and 0.40. At 0.95 retain A, B and C. [Sampling](https://en.wikipedia.org/wiki/Categorical_distribution) can choose any retained token with positive probability. [Greedy choice](https://en.wikipedia.org/wiki/Greedy_algorithm) would take A.

</details>

## 2. Design a parser that can say “unknown”

Given the source `Service auth. Owner unknown.` classify each response as supported, unsupported, malformed or an operational failure. Sketch a return type for each outcome.

```text
A  {"owner":null}
B  {"owner":"Platform"}
C  {"owner":
D  transport timeout
```

<details>
<summary>Check your reasoning</summary>

A is supported. B is well formed but unsupported. C needs a parse error. D has no response to parse. A [tagged union](https://en.wikipedia.org/wiki/Tagged_union) preserves distinctions that one empty string would erase.

</details>

## 3. Make the prompt fit

The context budget is 4,096 [tokens](https://en.wikipedia.org/wiki/Large_language_model#Tokenization). Reserve 768 for output, 420 for instructions, 508 for tool schemas and 800 for relevant history. Your evidence passages cost 900, 600 and 300 tokens. The first is a rule, the second is an outdated copy and the third is an exception. Choose passages and explain what you would log.

<details>
<summary>Check your reasoning</summary>

You have 1,600 tokens for evidence. Keep the 900-token rule and 300-token exception. Record source versions and which IDs were included. The outdated copy would conflict even if it fit.

</details>

## 4. Implement exact search

Use your preferred language to rank A=[6,8], B=[1,0], C=[-1,0] for q=[1,0] by [dot product](https://en.wikipedia.org/wiki/Dot_product) and [cosine](https://en.wikipedia.org/wiki/Cosine_similarity). Add D=[0,0]. Decide how to handle D, then write a test that rescales A by a positive constant.

<details>
<summary>Check your reasoning</summary>

Dot product ranks A, B, C among nonzero documents. Cosine ranks B, A, C with scores 1, 0.6 and −1. Reject or separately handle the zero vector before normalization. Positive rescaling preserves cosine.

</details>

## 5. Build the memory yourself

Write a command-line chat loop around `chat` from [Topic 02](02-llm-apis/README.md#make-one-call). Print the input token count each turn. Then keep only the last four messages plus the system message. Tell it your name, talk about something else for three turns and ask for your name. Predict the answer and the shape of the token counts first.

<details>
<summary>Check your reasoning</summary>

Without trimming, the input count climbs every turn because the whole transcript is resent. With trimming it levels off, and the name is gone once its message falls outside the window. Nothing in the model changed. You could keep the name by storing it separately and adding it to the system message.

If you have no model, write a fake `chat` that answers only from the messages it receives. The result is the same.

</details>

[Take the quiz](quiz.md) · [Phase 1](README.md) · [Roadmap](../index.md)
