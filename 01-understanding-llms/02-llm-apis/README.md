# LLM APIs, structured outputs and tool calls

**Predict first** — An [API](https://en.wikipedia.org/wiki/API) returns [HTTP 200](https://en.wikipedia.org/wiki/HTTP_200) and valid [JSON](https://en.wikipedia.org/wiki/JSON) saying `{"owner":"Platform"}`. Which of those facts tells you that Platform owns the service?

**Need** — Turn generated text into data a program can use and let a model request fresh facts.  
**Why it helps** — Explicit interfaces separate transport success, valid structure, factual support and permission to act.  
**How it works** — Send messages and a contract, inspect the response, validate it and decide in application code what happens next.

## Make one call

Here is a local example using [Ollama's chat endpoint](https://docs.ollama.com/api/chat). If you have a running server, set `MODEL` to an installed chat model's name. You can also trace the request on paper. Other providers use different endpoint and response shapes.

```python
import json, os, urllib.request

payload = {
    "model": os.environ["MODEL"],
    "messages": [
        {"role": "system", "content": "Extract the owner from the record. Use null if absent."},
        {"role": "user", "content": "Service token-store. Owner Platform."}
    ],
    "format": {
        "type": "object",
        "properties": {"owner": {"type": ["string", "null"]}},
        "required": ["owner"],
        "additionalProperties": False
    },
    "stream": False
}
request = urllib.request.Request(
    "http://localhost:11434/api/chat",
    data=json.dumps(payload).encode(),
    headers={"Content-Type": "application/json"}
)
with urllib.request.urlopen(request, timeout=60) as response:
    envelope = json.load(response)
record = json.loads(envelope["message"]["content"])
print(record)
```

Why parse twice? The outer JSON carries the provider's response. The assistant's content is itself a string containing JSON. A successful response might produce `{"owner":"Platform"}`. Validate that the decoded value matches the [schema](https://en.wikipedia.org/wiki/JSON_Schema) and compare the owner with the source record before relying on it.

**Required but nullable** means the key must exist even when its value is unknown. A schema requiring a nonempty team name in every case forces a poor choice when the source has none.

## Structured answer or tool request?

| Goal | Interface | Who has the missing information? |
| --- | --- | --- |
| Extract an owner from supplied text | Structured output | The input already contains it. |
| Find the current owner from a service ID | [Function calling](https://en.wikipedia.org/wiki/Large_language_model#Tool_use) | The live catalog has it. |
| Look up a known ID by a fixed rule | Direct function call | Your application already knows the operation. |

A tool-capable request can advertise `lookup_owner` with a required string `service_id`. A typical exchange is:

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

Preserve the provider's call identifiers when required. For multiple calls, match results to their requests even if they finish out of order. See [tool calling](https://docs.ollama.com/capabilities/tool-calling).

[What is Tool Calling? (IBM Technology)](https://www.youtube.com/watch?v=h8gMhXYAv1k)

## Failure paths

[Streaming](https://en.wikipedia.org/wiki/Streaming_data) delivers partial updates. Assemble the complete arguments before dispatch. A disconnected stream can leave valid-looking but incomplete text. Keep transport failure, refused or truncated generation, schema failure and a legitimate unknown separate. Retry only when the failure is transient and repeating the operation is safe.

**System test** — Feed a fake client a valid known owner, a null owner, an unknown tool, partial JSON and a [timeout](https://en.wikipedia.org/wiki/Timeout_(computing)). Only a complete, permitted tool request should reach a fake catalog. A final answer needs no tool execution.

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

## Check yourself

1. Why keep a null value distinct from a missing key?
2. The tool call was generated. Has the lookup happened?
3. Does JSON schema enforce factual accuracy?

<details>
<summary>Worked answers</summary>

1. Null represents an explicitly unknown owner. A missing required key violates the interface.
2. No. The host still needs to validate and execute it.
3. No. A fabricated string can have the correct type. Compare with the authoritative record.

</details>

[Structured outputs](https://docs.ollama.com/capabilities/structured-outputs) · [Local inference](../../05-independent-exploration/20-local-inference/README.md) · [DeepLearning.AI · Functions, Tools and Agents](https://www.deeplearning.ai/short-courses/functions-tools-agents-langchain/)

---

← [01 · LLM fundamentals](../01-llm-fundamentals/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [03 · Prompt and context engineering](../03-prompt-and-context-engineering/README.md) →
