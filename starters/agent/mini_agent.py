"""Minimal zero-dependency agent (Topics 08 and 10).

The agent is the `run` function: a loop, a message list and a few checks. Everything the
model "remembers" is in `messages`, which is sent again in full on every turn.

    python3 starters/agent/mini_agent.py                      # scripted model, no setup
    MODEL=<tool-capable model> python3 starters/agent/mini_agent.py --live   # local Ollama

The scripted model makes the loop reproducible. It proposes the same calls every time, so
you can break the harness on purpose and see which check catches it.
"""

import json
import os
import sys
import urllib.request

MAX_TURNS, MAX_TOOL_CALLS = 6, 3

SYSTEM = (
    "Find which team owns a service. Use the tools. Cite the source of your answer. "
    "If the tools cannot establish the owner, say so and name what is missing."
)


def lookup_catalog(service_id: str) -> dict:
    raise TimeoutError("catalog did not respond")


def lookup_directory(service_id: str) -> dict:
    owners = {"token-store": "Platform"}
    return {"owner": owners.get(service_id), "source": "directory-7"}


TOOLS = {
    "lookup_catalog": (lookup_catalog, "Look up the owner in the service catalog. Try this first."),
    "lookup_directory": (lookup_directory, "Look up the owner in the on-call directory. Fallback for the catalog."),
}
SCHEMAS = [
    {"type": "function", "function": {
        "name": name, "description": description,
        "parameters": {"type": "object", "properties": {"service_id": {"type": "string"}},
                       "required": ["service_id"]}}}
    for name, (_, description) in TOOLS.items()
]


def execute(name: str, args: dict) -> dict:
    """Run one tool. Every outcome becomes data the model can read. Nothing escapes."""
    if name not in TOOLS:
        return {"status": "rejected", "detail": f"no tool named {name}"}
    if not isinstance(args, dict) or set(args) != {"service_id"} or not isinstance(args["service_id"], str):
        return {"status": "rejected", "detail": "expected one string argument, service_id"}
    try:
        return {"status": "ok", **TOOLS[name][0](**args)}
    except Exception as error:
        return {"status": "error", "detail": str(error)}


def run(model, goal: str) -> dict:
    messages = [{"role": "system", "content": SYSTEM}, {"role": "user", "content": goal}]
    calls_used = 0
    for turn in range(1, MAX_TURNS + 1):
        reply = model(messages)                                   # 1. The model proposes.
        messages.append(reply)
        proposals = reply.get("tool_calls") or []
        if not proposals:                                         # 2. No proposal means it is done.
            return {"outcome": "answered", "answer": reply["content"], "calls": calls_used, "messages": messages}
        for proposal in proposals:
            name, args = proposal["function"]["name"], proposal["function"]["arguments"]
            if calls_used >= MAX_TOOL_CALLS:                      # 3. The harness decides.
                observation = {"status": "rejected", "detail": "tool budget exhausted, answer with what you have"}
            else:
                calls_used += name in TOOLS
                observation = execute(name, args)
            print(f"  turn {turn}  {name}({args})  ->  {observation}")
            messages.append({"role": "tool", "tool_name": name,   # 4. The result goes back in.
                             "content": json.dumps(observation)})
    return {"outcome": "stopped", "answer": None, "calls": calls_used, "messages": messages}


def call(name: str, **args) -> dict:
    return {"role": "assistant", "content": "", "tool_calls": [{"function": {"name": name, "arguments": args}}]}


def scripted_model(messages: list[dict]) -> dict:
    """Stands in for an LLM. Like one, it sees only `messages` and returns the next one."""
    if messages[-1]["role"] != "tool":
        return call("lookup_catalog", service_id="token-store")
    last = json.loads(messages[-1]["content"])
    if last["status"] == "ok" and last["owner"]:
        return {"role": "assistant", "content": f"{last['owner']} owns token-store [{last['source']}]."}
    if messages[-1]["tool_name"] == "lookup_catalog":
        return call("lookup_directory", service_id="token-store")
    return {"role": "assistant", "content": "The owner is unknown. Neither source returned one."}


def stubborn_model(messages: list[dict]) -> dict:
    """Never changes strategy. Only the harness can stop it."""
    return call("lookup_catalog", service_id="token-store")


def ollama_model(messages: list[dict]) -> dict:
    body = {"model": os.environ["MODEL"], "messages": messages, "tools": SCHEMAS, "stream": False}
    request = urllib.request.Request(
        os.environ.get("OLLAMA_URL", "http://localhost:11434") + "/api/chat",
        data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=120) as response:
        return json.load(response)["message"]


def main() -> None:
    goal = "Which team owns token-store?"
    if "--live" in sys.argv:
        result = run(ollama_model, goal)
        print(result["outcome"], "->", result["answer"])
        return

    print("Scripted model: the catalog fails, so it tries the directory")
    result = run(scripted_model, goal)
    print(f"  {result['outcome']}: {result['answer']}\n")
    assert result["calls"] == 2 and "Platform" in result["answer"] and "directory-7" in result["answer"]

    print("Stubborn model: repeats a failing call forever")
    result = run(stubborn_model, goal)
    print(f"  {result['outcome']} after {result['calls']} executed calls")
    assert result["outcome"] == "stopped" and result["calls"] == MAX_TOOL_CALLS
    print("\nAll checks passed.")


if __name__ == "__main__":
    main()
