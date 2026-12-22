# Sheet 07 · Model Context Protocol

AI Engineering · exercise sheet 07 · 20 points

**Name:**

**Date:**

Read Lesson 07 first, then work without it. Show how you reached each result, because the method earns points too. Write each answer under **Your answer:**. To hand it in, attach this file and the course file to a chat and write *“Grade my exercise sheet 07.”*

## Problem 1 · Who does what? · 4 points

Match each job to *host*, *client*, *server* or *model*. Use each one once.

- (a) Lists the tools it offers and runs them.
- (b) Suggests a tool call.
- (c) Decides which tools the model sees and which calls are allowed.
- (d) Sends protocol messages and matches replies to requests.

**Your answer:**

## Problem 2 · Which kind of result? · 6 points

For each event, choose how the server reports it: a *protocol error*, a result with `isError: true`, or a result with `isError: false`.

- (a) The tool name does not exist.
- (b) A date argument has the wrong format.
- (c) The search worked and found nothing.
- (d) The user may not see this record.
- (e) The request has no tool name at all.
- (f) The database behind the server does not answer.

**Your answer:**

## Problem 3 · Is it worth it? · 5 points

A company has 4 AI applications and 6 internal systems.

- (a) How many connections are needed at most if every application is connected to every system directly? How many parts are needed with MCP? **(2 points)**
- (b) Describe a situation in which you would not use MCP. **(1 point)**
- (c) You want to install an MCP server written by a stranger. Name one risk and one protection. **(2 points)**

**Your answer:**

## Problem 4 · Code: add a tool · 5 points

Add a tool `recent_changes(service_id)` to `starters/mcp/mini_mcp_server.py`. An unknown service and a known service without changes must give different results. Extend the self-test and hand in its output.

**Your answer:**
