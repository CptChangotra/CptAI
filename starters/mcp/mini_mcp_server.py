"""Minimal zero-dependency MCP server over stdio (Topic 07).

Speaks the stateless 2026-07-28 revision: every request names its protocol version in
`_meta`, and there is no handshake. Clients on 2025-11-25 can still connect, because the
server also answers their `initialize` request.

Use an official SDK for real servers. This file exists so you can read the whole protocol
exchange in one sitting.

    python3 starters/mcp/mini_mcp_server.py          # serve on stdin/stdout
    python3 starters/mcp/mini_mcp_server.py --test   # run the self-test
"""

import json
import sys

MODERN, LEGACY = "2026-07-28", "2025-11-25"
VERSION_KEY = "io.modelcontextprotocol/protocolVersion"
CAPABILITIES_KEY = "io.modelcontextprotocol/clientCapabilities"
SERVER_INFO = {"name": "cptai-service-catalog", "version": "0.2.0"}

CATALOG = {
    "registration": {"calls": ["identity"], "owner": "growth"},
    "identity": {"calls": ["token-store"], "owner": "auth"},
    "token-store": {"calls": [], "owner": "platform", "recent_deploy": "D42 at 09:52 UTC"},
}

TOOLS = [
    {
        "name": "lookup_service",
        "description": "Return the owner, downstream calls and latest deployment of one service. "
                       "Needs an exact service ID. Returns status unknown if the ID is not in the catalog.",
        "inputSchema": {
            "type": "object",
            "properties": {"service_id": {"type": "string", "description": "Exact ID, e.g. token-store"}},
            "required": ["service_id"],
            "additionalProperties": False,
        },
    }
]


class ProtocolError(Exception):
    """The request itself is wrong. The model probably cannot fix it."""

    def __init__(self, code: int, message: str, data: dict | None = None):
        super().__init__(message)
        self.error = {"code": code, "message": message, **({"data": data} if data else {})}


def tool_result(payload: dict, is_error: bool = False) -> dict:
    return {"content": [{"type": "text", "text": json.dumps(payload)}], "isError": is_error}


def call_tool(params: dict) -> dict:
    name, args = params.get("name"), params.get("arguments", {})
    if name != "lookup_service":
        raise ProtocolError(-32602, f"Unknown tool: {name}")
    # Bad arguments go back as a tool result, so the model can read the hint and try again.
    if not isinstance(args, dict) or set(args) != {"service_id"} or not isinstance(args["service_id"], str):
        return tool_result({"error": "Pass exactly one string argument named service_id."}, is_error=True)
    record = CATALOG.get(args["service_id"])
    if record is None:
        # A successful lookup that found nothing. Not an error.
        return tool_result({"service_id": args["service_id"], "status": "unknown", "owner": None})
    return tool_result({"service_id": args["service_id"], "status": "found", **record, "source": "catalog-42"})


def dispatch(method: str, params: dict) -> dict:
    meta = params.get("_meta") or {}
    if method == "initialize":  # Legacy clients only.
        return {"protocolVersion": LEGACY, "capabilities": {"tools": {}}, "serverInfo": SERVER_INFO}
    version = meta.get(VERSION_KEY)
    if version not in (None, MODERN):  # None means a legacy client that sent initialize earlier.
        raise ProtocolError(-32022, "Unsupported protocol version", {"supported": [MODERN], "requested": version})
    if version == MODERN and CAPABILITIES_KEY not in meta:
        raise ProtocolError(-32602, f"Missing _meta field: {CAPABILITIES_KEY}")
    if method == "server/discover":
        result = {"supportedVersions": [MODERN], "capabilities": {"tools": {}}}
    elif method == "tools/list":
        result = {"tools": TOOLS}
    elif method == "tools/call":
        result = call_tool(params)
    elif method == "ping" and version is None:
        result = {}
    else:
        raise ProtocolError(-32601, f"Method not found: {method}")
    if version == MODERN:
        result |= {"resultType": "complete", "_meta": {"io.modelcontextprotocol/serverInfo": SERVER_INFO}}
        if method != "tools/call":
            result |= {"ttlMs": 300_000, "cacheScope": "public"}
    return result


def handle(line: str) -> dict | None:
    try:
        request = json.loads(line)
    except json.JSONDecodeError:
        return {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}
    if not isinstance(request, dict) or not isinstance(request.get("method"), str):
        return {"jsonrpc": "2.0", "id": None, "error": {"code": -32600, "message": "Invalid request"}}
    if "id" not in request:
        return None  # Notifications never get a reply.
    reply = {"jsonrpc": "2.0", "id": request["id"]}
    try:
        return reply | {"result": dispatch(request["method"], request.get("params") or {})}
    except ProtocolError as problem:
        return reply | {"error": problem.error}


def self_test() -> None:
    def ask(method: str, version: str | None = MODERN, **params) -> dict:
        if version:
            params["_meta"] = {VERSION_KEY: version, CAPABILITIES_KEY: {}}
        return handle(json.dumps({"jsonrpc": "2.0", "id": 1, "method": method, "params": params}))

    def lookup(**arguments) -> tuple[bool, dict]:
        result = ask("tools/call", name="lookup_service", arguments=arguments)["result"]
        return result["isError"], json.loads(result["content"][0]["text"])

    assert MODERN in ask("server/discover")["result"]["supportedVersions"]
    assert ask("tools/list")["result"]["tools"][0]["name"] == "lookup_service"
    assert lookup(service_id="token-store")[1]["owner"] == "platform"

    # Three outcomes a careless server would blur together.
    is_error, payload = lookup(service_id="orion")
    assert not is_error and payload["status"] == "unknown"
    assert lookup(service="token-store")[0] is True
    assert ask("tools/call", name="delete_service", arguments={})["error"]["code"] == -32602

    assert ask("tools/list", version="1999-01-01")["error"]["code"] == -32022
    assert ask("initialize", version=None)["result"]["protocolVersion"] == LEGACY
    assert "resultType" not in ask("tools/list", version=None)["result"]
    assert handle('{"broken":')["error"]["code"] == -32700
    assert handle('{"jsonrpc":"2.0","method":"notifications/initialized"}') is None
    print("MCP self-test passed.")


def main() -> None:
    if "--test" in sys.argv:
        return self_test()
    print("cptai-service-catalog ready", file=sys.stderr)  # stdout carries protocol messages only.
    for line in sys.stdin:
        if line.strip() and (response := handle(line)) is not None:
            print(json.dumps(response), flush=True)


if __name__ == "__main__":
    main()
