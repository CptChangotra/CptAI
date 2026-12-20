# LLM APIs, structured outputs and tool calls

**Predict first** — An [API](https://en.wikipedia.org/wiki/API) returns [HTTP 200](https://en.wikipedia.org/wiki/HTTP_200) and valid [JSON](https://en.wikipedia.org/wiki/JSON) saying `{"owner":"Platform"}`. Which of those facts tells you that Platform owns the service?

**Need** — Turn generated text into data a program can use and let a model request fresh facts.  
**Why it helps** — Explicit interfaces separate transport success, valid structure, factual support and permission to act.  
**How it works** — Send messages and a contract, inspect the response, validate it and decide in application code what happens next.

## Make one call

To an application, a model is an HTTP endpoint. You send a list of messages and get one message back. This course uses [Ollama](https://docs.ollama.com/quickstart), which runs models on your own machine without an account or API key. Install it, then download a small model. Check the download size and your free memory first.

```sh
ollama pull gemma4:e2b
export MODEL=gemma4:e2b
```

Save this as `first_call.py`. The rest of the lesson builds on it. Only the standard library is needed. If you cannot run a model, trace the requests on paper.

```python
import json, os, urllib.request

def chat(messages, **extra):
    body = {"model": os.environ["MODEL"], "messages": messages, "stream": False, **extra}
    request = urllib.request.Request(
        "http://localhost:11434/api/chat",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=120) as response:
        return json.load(response)

reply = chat([
    {"role": "system", "content": "Answer in one sentence."},
    {"role": "user", "content": "What does an API gateway do?"},
])
print(reply["message"]["content"])
print(reply["done_reason"], reply["prompt_eval_count"], reply["eval_count"])
```

The **role** tells the model who is speaking.

| Role | Written by | Use it for |
| --- | --- | --- |
| `system` | You, the developer | Standing rules, output format, tone |
| `user` | The person or calling program | The current request and its data |
| `assistant` | The model | Earlier replies, sent back so the model can see them |
| `tool` | Your code | The result of an operation the model asked for |

Roles are formatted into one long token sequence before the model sees them. Models are trained to give system text more weight, but nothing enforces it. Never rely on a system message as a security boundary.

Always read more than the text. `done_reason` says why generation ended. `stop` means the model finished. `length` means it hit a limit and the output is cut off. The two counts are input and output tokens, which is what hosted providers bill.

## The model forgets everything between calls

The chat endpoint is **[stateless](https://en.wikipedia.org/wiki/Stateless_protocol)**. It keeps no conversation. Predict both outputs before running this.

```python
history = [{"role": "user", "content": "My service is called Orion."}]
history.append(chat(history)["message"])

question = {"role": "user", "content": "What is my service called?"}
print(chat([question])["message"]["content"])             # cannot know
print(chat(history + [question])["message"]["content"])   # can answer: Orion
```

A chatbot's memory is your application resending the transcript each turn. Two things follow. Input cost grows as the conversation grows, and you decide what the model remembers by deciding what you send. Some hosted APIs can store the conversation for you. The model still receives it as input.

## Get data instead of prose

Asking politely for JSON works most of the time. **Structured output** constrains generation to a [JSON Schema](https://en.wikipedia.org/wiki/JSON_Schema) instead.

```python
schema = {
    "type": "object",
    "properties": {"owner": {"type": ["string", "null"]}},
    "required": ["owner"],
    "additionalProperties": False,
}
envelope = chat([
    {"role": "system", "content": "Extract the owner from the record. Use null if absent."},
    {"role": "user", "content": "Service token-store. Owner Platform."},
], format=schema)
record = json.loads(envelope["message"]["content"])
print(record)
```

Why parse twice? The outer JSON carries the provider's response. The assistant's content is itself a string containing JSON. A successful response might produce `{"owner":"Platform"}`. Validate that the decoded value matches the schema and compare the owner with the source record before relying on it.

**Required but nullable** means the key must exist even when its value is unknown. A schema requiring a nonempty team name in every case forces a poor choice when the source has none.

## Let the model ask for a fact

Extraction works when the answer is already in the input. If the answer lives in a database, the model needs a way to request it. With **[tool calling](https://en.wikipedia.org/wiki/Large_language_model#Tool_use)**, also called function calling, you describe functions and the model may reply with a structured request to run one.

The name misleads many beginners. **The model never calls anything.** It writes down a function name and arguments. Your code decides whether to run it.

```python
CATALOG = {"token-store": {"owner": "Platform", "source": "catalog-42"}}

tools = [{"type": "function", "function": {
    "name": "lookup_owner",
    "description": "Return the team that owns a service, by exact service ID.",
    "parameters": {"type": "object",
                   "properties": {"service_id": {"type": "string"}},
                   "required": ["service_id"]},
}}]

messages = [{"role": "user", "content": "Who owns token-store?"}]
reply = chat(messages, tools=tools)["message"]
messages.append(reply)

for call in reply.get("tool_calls", []):
    name, args = call["function"]["name"], call["function"]["arguments"]
    if name != "lookup_owner" or not isinstance(args.get("service_id"), str):
        result = {"error": "unknown tool or invalid arguments"}
    else:
        result = CATALOG.get(args["service_id"], {"owner": None})
    messages.append({"role": "tool", "tool_name": name, "content": json.dumps(result)})

if reply.get("tool_calls"):
    reply = chat(messages, tools=tools)["message"]
print(reply["content"])
```

Two model calls happened. The first produced a request, the second turned the result into an answer.

```mermaid
sequenceDiagram
    accTitle: A tool request only becomes a lookup after host validation
    participant M as Model
    participant H as Host
    participant C as Catalog
    M->>H: lookup_owner for token-store
    H->>H: Validate tool, arguments and access
    H->>C: Read token-store
    C-->>H: Platform, catalog-42
    H->>M: Prior messages, call and result
    M-->>H: Platform owns it, per catalog-42
```

The **host** is your application. Put this exchange in a loop and you have an [agent](../../03-giving-models-capabilities/08-agents/README.md). Choose the simplest interface that has access to the missing information.

| Goal | Interface | Who has the missing information? |
| --- | --- | --- |
| Extract an owner from supplied text | Structured output | The input already contains it. |
| Find the current owner from a service ID | Tool call | The live catalog has it. |
| Look up a known ID by a fixed rule | Direct function call | Your application already knows the operation. |

[What is Tool Calling? (IBM Technology)](https://www.youtube.com/watch?v=h8gMhXYAv1k)

## Images, PDFs and audio

Many models accept more than text. Such a model is called **multimodal**. The call looks the same, with a file attached to the message.

- **Images** are turned into tokens too, so they use context and cost money. Larger images usually cost more. Models can misread small text, count objects wrongly and mix up positions, so check numbers taken from a screenshot.
- **PDFs** are harder than they look. Some APIs accept them directly. Otherwise extract the text, and send a picture of the page when tables or layout matter.
- **Audio** can go straight into some models. The common alternative is to turn speech into text first and continue with text, which also gives you something to search and check.

Everything else in this course still applies. A wrong number read from an invoice looks just as convincing as a right one.

## Moving to a hosted provider

The concepts carry over. The field names do not.

| Concept | What tends to differ |
| --- | --- |
| Authentication | Hosted APIs need a key. Read it from an environment variable or secret store. Never commit it or ship it in browser code. |
| System text | Some APIs take it as a message, others as a separate top-level field. |
| Output limit | Often required or advisable. It caps cost and can truncate an answer. |
| Tool calls | Many providers attach a call ID you must return with the result. Some encode arguments as a JSON string you need to parse. |
| Reasoning | An effort or budget setting controls how much the model works before answering. |

**Which model?** Start with a capable one and find out whether the task is possible at all. Once you have [test cases](../../04-reliable-systems/13-evals/README.md), try smaller and cheaper models against them. Public benchmarks help you build a shortlist. Your own cases decide. Pin an exact model version where the provider offers one, so behavior does not change underneath you.

## Failure paths

| What happened | Example | What to do |
| --- | --- | --- |
| Your request is wrong | 400, 401, 403 | Fix it. Retrying repeats the failure. |
| Temporary overload | 429, 5xx, dropped connection | Retry a few times with [exponential backoff](https://en.wikipedia.org/wiki/Exponential_backoff) plus a small random delay (**jitter**), so many clients do not all retry at the same moment. Respect `Retry-After`. |
| Cut off | Stop reason is a length limit | Discard partial JSON or arguments. Raise the limit or ask for less. |
| Declined | The model refuses | Show it as its own outcome. Do not parse it as data. |
| Malformed | Schema check fails | Reject. Retry once with the error message if the task allows. |
| Legitimate unknown | `{"owner": null}` | Report unknown. This is a success. |

Retry only when the failure is transient and repeating the operation is safe.

[Streaming](https://en.wikipedia.org/wiki/Streaming_data) delivers the reply in small pieces as they are generated, so users see text sooner. Assemble the complete arguments before dispatching a tool. A disconnected stream can leave valid-looking but incomplete text. When a response contains several tool calls, match each result to its request even if they finish out of order.

```mermaid
flowchart TD
    accTitle: Separate a failed request from a legitimate unknown
    R{"Complete response?"} -->|No| E["Handle error or truncation"]
    R -->|Yes| V{"Valid record?"}
    V -->|No| F["Reject malformed output"]
    V -->|Yes| A{"Owner present?"}
    A -->|Null| U["Report unknown"]
    A -->|Named| C["Check against the source"]
```

**System test** — Replace `chat` with a fake that returns a valid known owner, a null owner, an unknown tool, partial JSON and a [timeout](https://en.wikipedia.org/wiki/Timeout_(computing)). Only a complete, permitted tool request should reach a fake catalog. A final answer needs no tool execution.

## Check yourself

1. Why keep a null value distinct from a missing key?
2. The tool call was generated. Has the lookup happened?
3. Does JSON schema enforce factual accuracy?
4. A user says the chatbot “forgot” something from ten turns ago. Where do you look first?

<details>
<summary>Worked answers</summary>

1. Null represents an explicitly unknown owner. A missing required key violates the interface.
2. No. The host still needs to validate and execute it.
3. No. A fabricated string can have the correct type. Compare with the authoritative record.
4. Look at the messages your application sent on the latest turn. Older turns may have been trimmed or summarized. If the fact is absent there, the model never had a chance to use it.

</details>

## In short

- Model calls are stateless. Your application resends whatever should be remembered.
- A schema guarantees the shape of an answer, not its truth.
- A tool call is a request. Your code decides whether to run it.
- Keep failed, cut off, malformed and honestly unknown apart.

[Ollama chat endpoint](https://docs.ollama.com/api/chat) · [Structured outputs](https://docs.ollama.com/capabilities/structured-outputs) · [Tool calling](https://docs.ollama.com/capabilities/tool-calling) · [Local inference](../../05-independent-exploration/20-local-inference/README.md) · [DeepLearning.AI · Functions, Tools and Agents](https://www.deeplearning.ai/short-courses/functions-tools-agents-langchain/) · [Exercise sheet 02 (PDF)](../../frontend/downloads/sheets/02-llm-apis.pdf)

---

← [01 · LLM fundamentals](../01-llm-fundamentals/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [03 · Prompt and context engineering](../03-prompt-and-context-engineering/README.md) →
