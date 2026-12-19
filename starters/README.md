# Runnable Starters

Minimal, zero-dependency [Python 3](https://en.wikipedia.org/wiki/Python_(programming_language)) scripts (standard library only, no [API keys](https://en.wikipedia.org/wiki/API_key) required) that turn three core course concepts into code you can run, break, and extend.

| Starter | Topic | Run |
| --- | --- | --- |
| [mini_rag.py](rag/mini_rag.py) | [05 · RAG, chunking and reranking](../02-giving-models-knowledge/05-rag/README.md) | `python3 starters/rag/mini_rag.py` |
| [mini_eval.py](evals/mini_eval.py) | [13 · Evals and regression tests](../04-reliable-systems/13-evals/README.md) | `python3 starters/evals/mini_eval.py` |
| [mini_mcp_server.py](mcp/mini_mcp_server.py) | [07 · MCP · Model Context Protocol](../03-giving-models-capabilities/07-mcp/README.md) | `python3 starters/mcp/mini_mcp_server.py --test` |

To run `mini_mcp_server.py` as a live `stdio` [MCP](https://en.wikipedia.org/wiki/Model_Context_Protocol) server (for an MCP client or host), omit `--test`:

```sh
python3 starters/mcp/mini_mcp_server.py
```
