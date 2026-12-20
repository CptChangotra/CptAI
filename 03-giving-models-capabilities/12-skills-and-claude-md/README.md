# SKILL.md and CLAUDE.md

*Last reviewed December 2026. This area changes quickly, so check current vendor docs for version-specific details.*

**Predict first** — A skill works perfectly when invoked by name but never activates for natural-language requests. Which lines would you inspect first?

**Need** — New sessions forget project conventions, and recurring tasks need the same detailed instructions.  
**Why it helps** — Put frequently relevant context in the project briefing. Load specialized procedures only when they apply.  
**How it works** — [Claude Code](https://en.wikipedia.org/wiki/Claude_Code) reads relevant `CLAUDE.md` files and can select a skill by its description or through an explicit slash command.

**Background** — [Coding agents](https://en.wikipedia.org/wiki/AI_coding_agent) such as Claude Code read and edit files and run commands in your repository. Like any model, they start each session knowing nothing about your project. This lesson uses Claude Code for concrete file names. The idea of splitting standing context from on-demand procedures applies to any agent you build.

## Where does this instruction belong?

| Information | Put it in | Reason |
| --- | --- | --- |
| “Service IDs come from the catalog. All incident times use [UTC](https://en.wikipedia.org/wiki/Coordinated_Universal_Time).” | `CLAUDE.md` | Useful across many tasks in this project |
| “When triaging an outage, compare latency between servers with and without the new version.” | `SKILL.md` | Relevant to one repeatable procedure |
| “These are the 40 fields of the deployment event format.” | A reference file linked from the skill | Load only when parsing an event |
| “Fetch the latest deployments.” | A function, [API](https://en.wikipedia.org/wiki/API) or [MCP tool](../07-mcp/README.md) | Live facts change after a file is written |
| “This application must never restart production.” | Permissions and [harness](../10-harnesses/README.md) code | A written instruction alone cannot enforce a boundary |

## Why split them?

Imagine putting a 200-line incident [runbook](https://en.wikipedia.org/wiki/Runbook) in the project briefing. A session fixing a [CSS](https://en.wikipedia.org/wiki/CSS) typo would receive the same investigation instructions. Those lines cost context and introduce irrelevant choices. If the runbook lives only in a personal chat, the next engineer has to reconstruct it.

A skill loads in stages, which is called **[progressive disclosure](https://en.wikipedia.org/wiki/Progressive_disclosure)**. The host can advertise a short name and description, load the procedure when relevant, and open detailed references only when needed. The description therefore affects *whether* the skill gets selected. The body affects *what happens next*.

```mermaid
flowchart TD
    accTitle: Load specialized guidance only when the task needs it
    P["Project instructions"] --> C["Current task"]
    D["Skill descriptions"] --> C
    C --> Q{"Incident triage requested?"}
    Q -->|No| A["Continue ordinary work"]
    Q -->|Yes| S["Load triage SKILL.md"]
    S -->|If event format is unclear| R["Read deployment schema"]
    S --> T["Investigate with authorized tools"]
    R --> T
```

[Skills vs MCP vs RAG vs Memory (IBM Technology)](https://www.youtube.com/watch?v=X4FVEEegCbk)

## Example project layout

The following files are examples for a Claude Code project. This note does not install them.

```text
campus-app/
├── CLAUDE.md
└── .claude/
    └── skills/
        └── triage-incident/
            ├── SKILL.md
            └── references/
                └── deployment-event.md
```

### CLAUDE.md

```markdown
# Campus services

- Use the service catalog ID when joining logs and deployment records.
- Incident timestamps are UTC. Preserve the original offset when quoting logs.
- The dependency graph points from caller to callee.
```

Claude Code loads this file at the start of every session. Nested `CLAUDE.md` files load on demand when Claude works with files in their directory, so keep directory-specific guidance near the code it describes.

**Keep it short.** Every line costs context in every session, and long files are followed less reliably. The [documentation](https://code.claude.com/docs/en/memory) suggests staying under 200 lines. For each line, ask whether removing it would cause a mistake. Commands to build and test, conventions that differ from the norm and known traps usually earn their place. Facts visible in the code do not.

### .claude/skills/triage-incident/SKILL.md

```markdown
---
name: triage-incident
description: Investigate service timeouts or error spikes and recommend an owning team using deployment and trace evidence.
---

Identify the affected service and incident start time. Ask for either if missing.

Compare the first failing traces with the last healthy ones. Look up recent
changes on the affected path. When interpreting raw deployment events, read
[the event schema](references/deployment-event.md).

Report the team to contact, the evidence linking it to the incident and
one observation that could rule out the leading hypothesis. Label missing
measurements explicitly. Stop after the recommendation.
```

The [YAML](https://en.wikipedia.org/wiki/YAML) block between `---` lines is **frontmatter**. The [Markdown](https://en.wikipedia.org/wiki/Markdown) below it contains the procedure. In Claude Code, a user can invoke this project skill with `/triage-incident registration timeouts since 10:00 UTC`. Claude can also select it from a matching request.

[Claude Code Full Tutorial for Beginners (Tech With Tim)](https://www.youtube.com/watch?v=ntDIxaeo3Wg)

## Diagnose the failure

- **Skill never activates** — Check discovery and the description. Try explicit invocation to isolate selection from execution.
- **Skill activates on unrelated requests** — Replace vague descriptions like “helps with backend work” with the symptom and intended output.
- **Skill activates but invents results** — Check whether the required tools and evidence are available. Writing a procedure does not provide access to [telemetry](https://en.wikipedia.org/wiki/Telemetry).
- **The agent repeats a calculation inconsistently** — Move the calculation into a tested function. Keep the decision about when to use it in the skill.

**Portability** — The [Agent Skills specification](https://agentskills.io/specification) describes the skill format. Project paths, discovery and invocation depend on the host. `CLAUDE.md` is a Claude Code convention. [`AGENTS.md`](https://agents.md) is the equivalent shared by many other coding agents. Recent Claude Code versions read `AGENTS.md` when a project has no `CLAUDE.md`. If you keep both, a `CLAUDE.md` containing `@AGENTS.md` imports the shared file.

**Instructions or enforcement?** Both file types only advise. To block an action every time, use permission settings or a hook, which is a script the host runs at a fixed point such as before a tool call. For a skill with side effects, such as a deployment, `disable-model-invocation: true` in the frontmatter means only a person can start it.

## See why the description matters

| Description | What the host can infer |
| --- | --- |
| “Helps with engineering tasks” | Almost any coding request could match. |
| “Investigate service timeouts and recommend an owning team from deployment and trace evidence” | A symptom, an intended result and relevant evidence distinguish this from general debugging. |

Compare the example with [dev_tutor.md](../../dev_tutor.md). The tutor's description identifies when someone wants coaching. Its body explains how to respond to a wrong answer. Those decisions happen at different times.

**System test** — In separate sessions, try “Registration is timing out. Who should investigate?” and “Rename the timeout constant in a [unit test](https://en.wikipedia.org/wiki/Unit_testing).” Check whether the skill loaded as well as what the assistant said. The second request shares a keyword but has a different goal. [How to compare trials](../../04-reliable-systems/13-evals/README.md)

[5 Claude Code skills I use every single day (Matt Pocock)](https://www.youtube.com/watch?v=EJyuu6zlQCg)

## Check yourself

1. Where would you put a repository-wide convention for interpreting timestamps?
2. A skill runs correctly when named, but discovery misses it. What would you change first?
3. A release skill says “never publish without approval.” Is that enough to prevent unauthorized publication?

<details>
<summary>Worked answers</summary>

1. In project instructions such as `CLAUDE.md`. If only one importer uses the convention, keep it near that importer instead.
2. Check that the skill is eligible for automatic selection and that the host sees its description. If eligible, improve the description and compare both matching and unrelated prompts. Editing the procedure alone may never affect selection.
3. Enforce approval at the publication boundary, for example in the deployment service. Instructions guide decisions. The program holding the credentials controls the operation.

</details>

## In short

- Put what every session needs in CLAUDE.md or AGENTS.md, and keep it short.
- Put a procedure in a skill. Its description decides when it loads.
- Fetch facts that change with a tool.
- Files advise. Permissions and hooks enforce.

[Claude Code project memory](https://code.claude.com/docs/en/memory) · [Claude Code skills](https://code.claude.com/docs/en/skills) · [All notes](../../index.md) · [DeepLearning.AI × Anthropic · Claude Code](https://www.deeplearning.ai/short-courses/claude-code-a-highly-agentic-coding-assistant/) · [Exercise sheet 12 (PDF)](../../frontend/downloads/sheets/12-skills-and-claude-md.pdf)

---

← [11 · Guardrails](../11-guardrails/README.md) · [Phase overview](../README.md) · [Practice](../exercises.md) · [Roadmap](../../index.md) · [13 · Evals and regression tests](../../04-reliable-systems/13-evals/README.md) →
