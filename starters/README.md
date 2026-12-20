# Runnable Starters

Small [Python 3.10+](https://en.wikipedia.org/wiki/Python_(programming_language)) scripts that turn core ideas from the course into code you can run, break and extend. They use the standard library only and need no [API key](https://en.wikipedia.org/wiki/API_key).

| Starter | Topic | Run | Then try this |
| --- | --- | --- | --- |
| [mini_rag.py](rag/mini_rag.py) | [05 · RAG](../02-giving-models-knowledge/05-rag/README.md) | `python3 starters/rag/mini_rag.py` | Remove `expand_to_section` and read the prompt. Which fact is missing? |
| [mini_mcp_server.py](mcp/mini_mcp_server.py) | [07 · MCP](../03-giving-models-capabilities/07-mcp/README.md) | `python3 starters/mcp/mini_mcp_server.py --test` | Print a banner to stdout in `main`. What does a client see? |
| [mini_agent.py](agent/mini_agent.py) | [08 · Agents](../03-giving-models-capabilities/08-agents/README.md) and [10 · Harnesses](../03-giving-models-capabilities/10-harnesses/README.md) | `python3 starters/agent/mini_agent.py` | Stop appending tool results to `messages`. |
| [mini_eval.py](evals/mini_eval.py) | [13 · Evals](../04-reliable-systems/13-evals/README.md) | `python3 starters/evals/mini_eval.py` | Change the random seed a few times. How much does the flaky score move? |

The scripts check themselves with assertions. After you break something on purpose, the failing assertion tells you which guarantee it was protecting.

## Use a real model

`mini_agent.py` can drive a local model through [Ollama](https://docs.ollama.com/quickstart). Pick one that supports tool calling. Run it several times, because the path it takes can vary.

```sh
MODEL=gemma4:e2b python3 starters/agent/mini_agent.py --live
```

## Connect the MCP server to a client

Without `--test`, the server waits for messages on standard input. Point an [MCP](https://en.wikipedia.org/wiki/Model_Context_Protocol) client at this command, using the absolute path.

```sh
python3 starters/mcp/mini_mcp_server.py
```
