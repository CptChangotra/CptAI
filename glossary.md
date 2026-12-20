# Glossary

Short working definitions. The number after an entry links to the lesson that explains the term properly.

## Models and generation

| Term | Meaning |
| --- | --- |
| Context window | The maximum number of tokens one model call can handle. [01](01-understanding-llms/01-llm-fundamentals/README.md#the-context-budget) |
| Decoding | Choosing the next token from the model's probabilities. [01](01-understanding-llms/01-llm-fundamentals/README.md#why-plausible-answers-vary) |
| Foundation model | A large model trained on broad data that others build on. |
| Hallucination | Fluent output that no evidence supports. [01](01-understanding-llms/01-llm-fundamentals/README.md#the-whole-idea-in-one-function) |
| Inference | Running a trained model to get output. [01](01-understanding-llms/01-llm-fundamentals/README.md#where-the-behavior-comes-from) |
| Knowledge cutoff | The date after which the training data contains nothing. [01](01-understanding-llms/01-llm-fundamentals/README.md#where-the-behavior-comes-from) |
| LLM | Large language model. Predicts the next token from the tokens so far. [01](01-understanding-llms/01-llm-fundamentals/README.md) |
| Logit | The raw score for a token before softmax turns it into a probability. [01](01-understanding-llms/01-llm-fundamentals/README.md#why-plausible-answers-vary) |
| Multimodal | Able to take or produce more than text, such as images or audio. |
| Parameters, weights | The learned numbers inside a model. [01](01-understanding-llms/01-llm-fundamentals/README.md#the-whole-idea-in-one-function) |
| Reasoning model | A model trained to write intermediate tokens before its answer. [01](01-understanding-llms/01-llm-fundamentals/README.md#where-the-behavior-comes-from) |
| Temperature | A setting that sharpens or flattens the token probabilities. [01](01-understanding-llms/01-llm-fundamentals/README.md#why-plausible-answers-vary) |
| Token | The unit of text a model reads, writes and is billed by. [01](01-understanding-llms/01-llm-fundamentals/README.md#the-whole-idea-in-one-function) |
| Top-p | Sampling only from the most likely tokens that together reach probability p. [01](01-understanding-llms/01-llm-fundamentals/README.md#why-plausible-answers-vary) |
| Transformer | The neural network design behind nearly all current LLMs. [01](01-understanding-llms/01-llm-fundamentals/README.md#look-inside-one-prediction) |

## Calling a model

| Term | Meaning |
| --- | --- |
| Context engineering | Deciding what goes into each model call. [03](01-understanding-llms/03-prompt-and-context-engineering/README.md) |
| Few-shot | Including worked examples in the prompt. [03](01-understanding-llms/03-prompt-and-context-engineering/README.md#the-techniques-worth-knowing) |
| Prompt | The input text for a model call. [03](01-understanding-llms/03-prompt-and-context-engineering/README.md) |
| Stateless | Keeping nothing between requests. Model calls work this way. [02](01-understanding-llms/02-llm-apis/README.md#the-model-forgets-everything-between-calls) |
| Streaming | Delivering the reply in pieces while it is generated. [02](01-understanding-llms/02-llm-apis/README.md#failure-paths) |
| Structured output | Constraining a reply to a schema. [02](01-understanding-llms/02-llm-apis/README.md#get-data-instead-of-prose) |
| System message | Standing instructions from the developer. [02](01-understanding-llms/02-llm-apis/README.md#make-one-call) |
| Tool call, function call | A model's structured request that your code run something. [02](01-understanding-llms/02-llm-apis/README.md#let-the-model-ask-for-a-fact) |

## Search and knowledge

| Term | Meaning |
| --- | --- |
| ANN, HNSW | Approximate nearest-neighbor search, and a popular index for it. [04](01-understanding-llms/04-embeddings-and-vector-search/README.md#from-three-documents-to-a-vector-index) |
| BM25 | The standard formula for ranking documents by matching words. [04](01-understanding-llms/04-embeddings-and-vector-search/README.md#when-lexical-search-wins) |
| Chunk | A passage that is indexed and retrieved as a unit. [05](02-giving-models-knowledge/05-rag/README.md#choose-a-unit-of-evidence) |
| Cosine similarity | How closely two vectors point the same way, from −1 to 1. [04](01-understanding-llms/04-embeddings-and-vector-search/README.md#do-one-search-by-hand) |
| Embedding | A list of numbers representing a text, placed near similar texts. [04](01-understanding-llms/04-embeddings-and-vector-search/README.md#text-as-coordinates) |
| GraphRAG | Retrieval that follows relationships between records. [06](02-giving-models-knowledge/06-graphrag-neo4j/README.md) |
| Grounding | Basing an answer on supplied evidence that can be checked. [05](02-giving-models-knowledge/05-rag/README.md) |
| Hybrid search | Combining word matching with vector search. [04](01-understanding-llms/04-embeddings-and-vector-search/README.md#when-lexical-search-wins) |
| RAG | Retrieval-augmented generation. Search first, then answer from the results. [05](02-giving-models-knowledge/05-rag/README.md) |
| Recall@k | The share of needed items found in the top k results. [05](02-giving-models-knowledge/05-rag/README.md#measure-the-part-that-failed) |
| Reranker | A slower, more accurate model that reorders a short list. [05](02-giving-models-knowledge/05-rag/README.md#retrieve-broadly-read-narrowly) |
| RRF | Reciprocal rank fusion. Merges rankings by position. [05](02-giving-models-knowledge/05-rag/README.md#retrieve-broadly-read-narrowly) |

## Agents

| Term | Meaning |
| --- | --- |
| Agent | A system in which a model chooses the next action at runtime. [08](03-giving-models-capabilities/08-agents/README.md#when-does-a-workflow-become-an-agent) |
| Agentic loop | Propose, execute, observe, repeat. [08](03-giving-models-capabilities/08-agents/README.md#the-agentic-loop) |
| Compaction | Replacing long history with a summary. [09](03-giving-models-capabilities/09-memory-and-state/README.md#when-the-conversation-outgrows-the-window) |
| Guardrail | A check or limit on inputs, actions or outputs. [11](03-giving-models-capabilities/11-guardrails/README.md) |
| Harness | The ordinary code around the model that runs tools and enforces limits. [10](03-giving-models-capabilities/10-harnesses/README.md) |
| Host | The application that talks to the model and executes its proposals. [02](01-understanding-llms/02-llm-apis/README.md#let-the-model-ask-for-a-fact) |
| Idempotency key | An ID that makes a repeated request safe. [09](03-giving-models-capabilities/09-memory-and-state/README.md#follow-a-crash) |
| MCP | Model Context Protocol. A common interface between AI applications and tools. [07](03-giving-models-capabilities/07-mcp/README.md) |
| Prompt injection | Hostile text that a model mistakes for instructions. [11](03-giving-models-capabilities/11-guardrails/README.md#the-attack-you-have-to-plan-for) |
| Skill | A written procedure an agent loads when a task needs it. [12](03-giving-models-capabilities/12-skills-and-claude-md/README.md) |
| Workflow | Model calls in an order fixed by code. [08](03-giving-models-capabilities/08-agents/README.md#workflows-to-try-first) |

## Quality and operations

| Term | Meaning |
| --- | --- |
| Eval | A test for behavior that varies between runs. [13](04-reliable-systems/13-evals/README.md) |
| KV cache | Stored attention data that lets a model avoid reprocessing earlier tokens. [15](04-reliable-systems/15-performance-and-cost/README.md#what-exactly-are-you-caching) |
| LLM as a judge | Using a model to grade another model's output. [13](04-reliable-systems/13-evals/README.md#test-the-grader-before-trusting-it) |
| pass@k, pass^k | At least one of k attempts succeeds, or all of them do. [13](04-reliable-systems/13-evals/README.md#why-the-same-average-can-hide-a-regression) |
| Prefill, decode | Processing the input, then generating the output. [15](04-reliable-systems/15-performance-and-cost/README.md#diagnose-latency) |
| Prompt caching | Reusing the processed beginning of a repeated prompt. [15](04-reliable-systems/15-performance-and-cost/README.md#make-the-prefix-reusable) |
| Trace, span | The record of one run, and one timed operation within it. [14](04-reliable-systems/14-observability/README.md#what-to-collect) |
| TTFT | Time to first token. [15](04-reliable-systems/15-performance-and-cost/README.md#diagnose-latency) |

## Changing and running models

| Term | Meaning |
| --- | --- |
| Distillation | Training a small model on signals from a larger one. [19](05-independent-exploration/19-fine-tuning/README.md#distillation-answers-a-different-question) |
| Fine-tuning | Continuing training on your own examples. [19](05-independent-exploration/19-fine-tuning/README.md) |
| LoRA | Fine-tuning through small added matrices while the base stays frozen. [19](05-independent-exploration/19-fine-tuning/README.md#lora-by-counting-parameters) |
| Open-weight model | A model whose weights you may download. [20](05-independent-exploration/20-local-inference/README.md) |
| Quantization | Storing weights with fewer bits. [20](05-independent-exploration/20-local-inference/README.md#estimate-memory-before-downloading) |

[Roadmap](index.md) · [Starter scripts](starters/README.md)
