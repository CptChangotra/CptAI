# Local inference and deployment

*Last reviewed December 2026. This area changes quickly, so check current vendor docs for version-specific details.*

**Predict first** — A four-billion-parameter model uses four-bit weights. Does a machine with two gigabytes of free memory necessarily have enough room to serve it?

**Need** — Decide whether running a model on your hardware meets your [latency](https://en.wikipedia.org/wiki/Latency_(engineering)), privacy, cost and availability goals.\
**Why it helps** — A local server lets you control the runtime and observe resource use directly.  
**How it works** — A runtime loads compatible weights, [tokenizes](https://en.wikipedia.org/wiki/Large_language_model#Tokenization) inputs, processes the [prompt](https://en.wikipedia.org/wiki/Prompt_engineering), decodes output tokens and returns them through a local interface.

A local model is a file of weights plus a program that runs them, the **runtime** or **inference server**. “Open-weight” means you may download the file. Read the license before using it commercially.

| Runtime | Typical use |
| --- | --- |
| [Ollama](https://docs.ollama.com) | Easiest start on a laptop. Manages downloads and serves an API. |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | Fine control on CPUs and consumer GPUs. Uses model files in the GGUF format, which often hold quantized weights. |
| [vLLM](https://docs.vllm.ai/en/latest/) | Serving many users on server GPUs |

## Estimate memory before downloading

Four billion weights times four bits gives sixteen billion bits. Divide by eight to get two billion bytes, roughly 2 GB in decimal units. This is a raw weight estimate. [Quantization](https://en.wikipedia.org/wiki/Large_language_model#Quantization) metadata, higher-precision layers, temporary buffers, the runtime and the [attention cache](https://en.wikipedia.org/wiki/Attention_(machine_learning)#KV_cache) require additional memory.

**Quantization** represents values with fewer bits, usually with scaling information. Two models with different quantization settings can behave differently even with the same original weights. Measure quality and speed on your tasks. Smaller storage does not guarantee faster decoding on every backend.

For a conventional [transformer](https://en.wikipedia.org/wiki/Transformer_(deep_learning)) with a full attention cache, memory for cached keys and values grows with the number of stored tokens and [concurrent](https://en.wikipedia.org/wiki/Concurrent_computing) sequences. A model that fits a short single-user request may struggle with several long conversations.

You can estimate that cache from the model's configuration file. Recall from [Topic 01](../../01-understanding-llms/01-llm-fundamentals/README.md#look-inside-one-prediction) that attention uses a key and a value for every token. Each layer does this several times in parallel with smaller vectors. Each parallel copy is a **head**, and the length of its vectors is the **head dimension**.

```text
bytes per token = 2 × layers × key-value heads × head dimension × bytes per number

Example           2 × 32 × 8 × 128 × 2 bytes = 131,072 bytes = 128 KiB per token
8,192 tokens      128 KiB × 8,192 = 1 GiB for one conversation
Four at once      4 GiB, on top of the weights
```

These are illustrative values. Many newer models shrink the cache, for example by looking back over fewer tokens or storing it with fewer bits, so measure as well.

**Speed has a ceiling too.** To generate one token, the processor reads roughly all the weights once. **Memory bandwidth** is how many bytes it can read per second. Divided by the model size, it gives an upper limit for a single conversation. With 100 GB/s and 2 GB of weights, that is 50 tokens per second, however fast the chip computes. This is why a smaller quantization often runs faster, and why GPUs with fast memory do so well. **Mixture-of-experts** models are split into parts and use only a few of them for each token, so they can beat this estimate.

[Reverse-engineering GGUF: Post-Training Quantization (Julia Turc)](https://www.youtube.com/watch?v=vW30o4U9BFE)

[What Is Quantization? How AI Models Get Smaller & Faster (IBM Technology)](https://www.youtube.com/watch?v=mmns33BsBcY)

## Trace a local request

Here is an optional [Ollama quickstart](https://docs.ollama.com/quickstart) example. With the local service running, choose an available model that fits the machine. Pulling a new model downloads weights. The example uses a tag from the quickstart.

```sh
ollama pull gemma4:e2b
export MODEL=gemma4:e2b
curl -sS http://localhost:11434/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"model":"gemma4:e2b","messages":[{"role":"user","content":"Reply with the word ready."}],"stream":false}'
ollama ps
```

If using another tag, change it in the request too. The [environment variable](https://en.wikipedia.org/wiki/Environment_variable) also works with the [Topic 02 Python example](../../01-understanding-llms/02-llm-apis/README.md).

1. **Load** — A cold request may need to load the model into memory.
2. **Prefill** — The runtime processes the input and builds attention state.
3. **Decode** — It generates successive tokens using prior state.
4. **Serve** — Your application validates the response and handles [timeouts](https://en.wikipedia.org/wiki/Timeout_(computing)), errors and cancellation.

```mermaid
sequenceDiagram
    accTitle: A local request has separate loading, prefill and decode costs
    participant A as Application
    participant S as Local server
    participant M as Model runtime
    A->>S: Chat request
    opt Cold start
        S->>M: Load weights
    end
    S->>M: Tokenize and prefill
    loop Until stop or limit
        M->>M: Decode next token
    end
    M-->>S: Completion and timings
    S-->>A: Response for validation
```

## Read the measurements

For an illustrative response with `eval_count=80` and `eval_duration=4000000000` nanoseconds, generation took four seconds. Divide 80 by four to get 20 output tokens per second. That excludes waiting, loading and prompt processing. [Ollama's usage fields](https://docs.ollama.com/api/usage) distinguish these durations.

Compare the first and subsequent requests, then increase prompt length while holding the requested output fixed. Record actual output lengths. If the prompt is slow but decoding stays fast, investigate prefill and context size before changing models.

## From laptop to deployment

Keep the service local for single-user experiments. Before sharing it, plan [authentication](https://en.wikipedia.org/wiki/Authentication), request limits, queue capacity, monitoring and a way to restore a previous model version. Record the model revision, quantization, runtime and prompt template alongside evaluation results. Check where tools, logs and external [APIs](https://en.wikipedia.org/wiki/API) send data even if generation runs locally.

**System test** — Use a fixed set of extraction, abstention and tool-selection cases. Compare two configurations under the same budgets. Report valid answers, peak memory, cold and warm latency, and failures under concurrent requests. A [throughput](https://en.wikipedia.org/wiki/Computer_performance) win with broken tool calls may fail your use case.

```mermaid
flowchart TD
    accTitle: Bound concurrent work before it reaches the model
    C["Client"] --> A{"Authorized and within limits?"}
    A -->|No| R["Reject with reason"]
    A -->|Yes| Q{"Queue has capacity?"}
    Q -->|No| B["Report busy"]
    Q -->|Yes| W["Inference worker"]
    W --> V["Validate response"]
    W --> M["Measure latency and memory"]
```

[How to Quantize an LLM with GGUF or AWQ (Trelis Research)](https://www.youtube.com/watch?v=XM8pllpBVA0)

## Check yourself

1. Why is two GB insufficient as a guarantee?
2. What does the warm run hide?
3. Does local inference ensure that every document stays local?

<details>
<summary>Worked answers</summary>

1. The estimate covers raw weights only. The runtime needs additional memory for computation and cached state.
2. It may avoid loading weights and may reuse prompt state. Separate those effects when benchmarking.
3. No. Check retrieval, remote tools, logging and any fallback endpoint independently.

</details>

## In short

- Weights take parameters × bits ÷ 8 bytes. Then add cache and overhead.
- The cache grows with context length and number of conversations.
- Measure loading, reading the input and generating separately.
- A local model does not guarantee that all data stays local.

[Quantization overview](https://huggingface.co/docs/transformers/en/quantization/overview) · [Context length](https://docs.ollama.com/context-length) · [Ollama configuration](https://docs.ollama.com/faq) · [DeepLearning.AI · Quantization Fundamentals](https://www.deeplearning.ai/short-courses/quantization-fundamentals/) · [DeepLearning.AI · Quantization in Depth](https://www.deeplearning.ai/short-courses/quantization-in-depth/) · [Exercise sheet 20 (PDF)](../../frontend/downloads/sheets/20-local-inference.pdf)

---

← [19 · Fine-tuning, LoRA and distillation](../19-fine-tuning/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md)
