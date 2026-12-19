"""Minimal zero-dependency MCP JSON-RPC 2.0 server over stdio (Topic 07).

Implements:
- initialize
- tools/list
- tools/call (with strict argument validation against the service catalog)

Run live over stdio:
    python3 starters/mcp/mini_mcp_server.py

Run built-in self-test:
    python3 starters/mcp/mini_mcp_server.py --test
"""

import json
import sys

CATALOG = {
    "registration": {"calls": ["identity"], "owner": "growth"},
    "identity": {"calls": ["token-store"], "owner": "auth"},
    "token-store": {"calls": [], "owner": "platform", "recent_deploy": "D42 at 09:52 UTC"},
}

TOOLS = [
    {
        "name": "lookup_service",
        "description": "Return owner, downstream calls, and recent deployment for a service ID.",
        "inputSchema": {
            "type": "object",
            "properties": {"service_id": {"type": "string"}},
            "required": ["service_id"],
            "additionalProperties": False,
        },
    }
]


def handle_request(req: dict) -> dict | None:
    method = req.get("method")
    req_id = req.get("id")
    if method == "notifications/initialized":
        return None
    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": "2024-11-05",
                "capabilities": {"tools": {}},
                "serverInfo": {"name": "cptai-service-catalog", "version": "0.1.0"},
            },
        }
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}
    if method == "tools/call":
        params = req.get("params") or {}
        name = params.get("name")
        args = params.get("arguments") or {}
        if name != "lookup_service":
            return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Unknown tool: {name}"}}
        service_id = args.get("service_id")
        if not isinstance(service_id, str) or not service_id.strip():
            return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32602, "message": "service_id must be a non-empty string"}}
        record = CATALOG.get(service_id)
        if record is None:
            payload = {"service_id": service_id, "owner": None, "status": "unknown"}
        else:
            payload = {"service_id": service_id, **record, "source": "catalog-42"}
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {"content": [{"type": "text", "text": json.dumps(payload)}]},
        }
    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method not found: {method}"}}


def run_self_test() -> None:
    init = handle_request({"jsonrpc": "2.0", "id": 1, "method": "initialize"})
    assert init and init["result"]["serverInfo"]["name"] == "cptai-service-catalog"
    listed = handle_request({"jsonrpc": "2.0", "id": 2, "method": "tools/list"})
    assert listed and listed["result"]["tools"][0]["name"] == "lookup_service"
    found = handle_request({
        "jsonrpc": "2.0", "id": 3, "method": "tools/call",
        "params": {"name": "lookup_service", "arguments": {"service_id": "token-store"}},
    })
    data = json.loads(found["result"]["content"][0]["text"])
    assert data["owner"] == "platform" and "D42" in data["recent_deploy"]
    missing = handle_request({
        "jsonrpc": "2.0", "id": 4, "method": "tools/call",
        "params": {"name": "lookup_service", "arguments": {"service_id": "orion"}},
    })
    mdata = json.loads(missing["result"]["content"][0]["text"])
    assert mdata["owner"] is None and mdata["status"] == "unknown"
    bad = handle_request({
        "jsonrpc": "2.0", "id": 5, "method": "tools/call",
        "params": {"name": "delete_service", "arguments": {}},
    })
    assert "error" in bad
    print("MCP self-test passed:", json.dumps(data))


def main() -> None:
    if "--test" in sys.argv:
        run_self_test()
        return
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        req = json.loads(line)
        resp = handle_request(req)
        if resp is not None:
            sys.stdout.write(json.dumps(resp) + "\n")
            sys.stdout.flush()


if __name__ == "__main__":
    main()
