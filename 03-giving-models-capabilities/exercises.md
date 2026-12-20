# Phase 3 exercises · Giving models capabilities

## 1. Locate the missing call

A [client](https://en.wikipedia.org/wiki/Client-server_model) lists `lookup_owner` and `get_latency`. The host gives the model only `lookup_owner`. The model says [latency](https://en.wikipedia.org/wiki/Latency_(engineering)) is unavailable. The server saw zero calls. Draw the [message sequence](https://en.wikipedia.org/wiki/Sequence_diagram) and identify where to investigate first.

<details>
<summary>Check your reasoning</summary>

Check host selection, policy and schema translation. The server advertised the tool but the model never received it. Avoid changing the server until you understand the host’s selection.

</details>

## 2. Run the loop on paper

Budget two tool calls. The goal is to find an owner. The first call gets a catalog [timeout](https://en.wikipedia.org/wiki/Timeout_(computing)). You have a permitted directory fallback. Write the next action and final [state](https://en.wikipedia.org/wiki/State_(computer_science)) for each fallback result — known owner, successful empty search and permission denied.

<details>
<summary>Check your reasoning</summary>

A verified directory owner supports an answer with its source. Empty means the directory found no match. Denied means the directory could not be checked. All three have zero remaining tool calls. Preserve the distinct outcomes.

</details>

## 3. Crash after a write

A permitted ticket operation stores key K, sends its request, then crashes. The remote service guarantees one effect per key and identical payload for 24 hours. Explain recovery after five minutes and after two days.

<details>
<summary>Check your reasoning</summary>

Within five minutes reconcile first or safely repeat with K and the same payload under the guarantee. After two days the guarantee has expired. Inspect authoritative records before any repeat. Report uncertainty if reconciliation fails.

</details>

## 4. Sort the instructions

Place four requirements at the right boundary. Record times in [UTC](https://en.wikipedia.org/wiki/Coordinated_Universal_Time) throughout the repository. Follow a triage procedure on outage requests. Read current deployment status. Never send a message for a read-only task.

<details>
<summary>Check your reasoning</summary>

Use project guidance for UTC, a scoped skill for triage, a live lookup tool for deployment status and enforce the send prohibition in permissions or dispatch code. Test the final boundary with a fake sender.

</details>

## 5. Break the agent

Open [`mini_agent.py`](../starters/agent/mini_agent.py). Add a check that stops the run when the same tool is called with the same arguments and returns the same result twice in a row. Write the test first, using `stubborn_model`. Then explain why comparing only the tool name would be wrong.

<details>
<summary>Check your reasoning</summary>

The stubborn model should now stop after two executed calls instead of three. Key the check on the tool name, the arguments in a canonical form such as sorted JSON, and the result. Looking up two different services is progress even though the tool name repeats. A retry that returns something new is progress too. Report why the run stopped, so the caller can tell a loop from an exhausted budget.

</details>

[Take the quiz](quiz.md) · [Phase 3](README.md) · [Roadmap](../index.md)
