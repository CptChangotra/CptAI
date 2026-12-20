# CptAI · CaptainAI

> **This course is designed for live practice with an [LLM](https://en.wikipedia.org/wiki/Large_language_model) [chatbot](https://en.wikipedia.org/wiki/Chatbot).** Set up the [AI Engineering Tutor](tutor/README.md) for the full course, or pair [Dev Tutor](dev_tutor.md) with a single lesson. Ask your tutor to give you one problem at a time, wait for your prediction, and challenge your reasoning before showing the worked answer. Write the code yourself and bring back your test results for review.

Start with [01 · LLM fundamentals](01-understanding-llms/01-llm-fundamentals/README.md), then try the [CLI assistant](01-understanding-llms/challenges.md#1-cli-assistant) after Topic 02. If you already know the material, use the phase quiz to find the first decision you cannot explain.

## What is AI engineering?

AI engineering is building software on top of models that somebody else has already trained. Machine learning engineers and researchers make models. You take one that answers through an API and turn it into something people can depend on.

Most of your existing skills carry over. Four things are new.

| You are used to | With a model |
| --- | --- |
| The same input gives the same output | Output varies, so you measure rates instead of single passes |
| Errors raise exceptions | Wrong answers look exactly like right ones |
| Code and data are separate | Any text the model reads can influence what it does |
| Compute is cheap per request | Every call has a visible price and takes seconds |

The rest of this course is about handling those four rows.

## Before you start

**You need** solid programming experience, comfort with HTTP and JSON, and a terminal. Code samples use [Python 3.10 or later](https://en.wikipedia.org/wiki/Python_(programming_language)) with the standard library only. No machine learning background is assumed. For the maths, knowing what a vector and a probability are is enough.

**Optional** — Install [Ollama](https://docs.ollama.com/quickstart) to run real models on your own computer. [Topic 02](01-understanding-llms/02-llm-apis/README.md#make-one-call) shows how. Every lesson can also be followed on paper, and the [starter scripts](starters/README.md) run without a model.

**Unknown word?** Look it up in the [glossary](glossary.md).

**Short on time?** Read 01, 02, 03, 05, 08 and 13 in that order. They cover the ideas everything else builds on.

## The running example

Most lessons use the same small, fictional system, so you can concentrate on the new idea. It is worth a minute now.

A campus has an exam **registration** service. It calls **identity**, which calls **token-store**. At 09:52 [UTC](https://en.wikipedia.org/wiki/Coordinated_Universal_Time), deployment **D42** changed token-store, which the **Platform** team owns. At 10:00, registration started timing out. You are building an assistant that answers, **“Which team should we contact first, and why?”**

```text
registration  ── calls ──▶  identity  ── calls ──▶  token-store
10:00 timeouts begin                                09:52 change D42
                                                    owned by Platform
```

Notice what the facts do not say. D42 came shortly before the outage and sits on the path. That makes it a good lead and not a proven cause. Much of this course is about getting a model to respect that difference.

## Roadmap

| Phase | Topics | Practice |
| --- | --- | --- |
| [1 · Understanding LLMs](01-understanding-llms/README.md) | 01–04 · Generation, [APIs](https://en.wikipedia.org/wiki/API), [prompts](https://en.wikipedia.org/wiki/Prompt_engineering), [embeddings](https://en.wikipedia.org/wiki/Embedding_(machine_learning)) | [Exercises](01-understanding-llms/exercises.md) · [Quiz](01-understanding-llms/quiz.md) · [Projects](01-understanding-llms/challenges.md) |
| [2 · Giving models knowledge](02-giving-models-knowledge/README.md) | 05–06 · [Retrieval](https://en.wikipedia.org/wiki/Information_retrieval), [reranking](https://en.wikipedia.org/wiki/Learning_to_rank) and [graphs](https://en.wikipedia.org/wiki/Graph_(discrete_mathematics)) | [Exercises](02-giving-models-knowledge/exercises.md) · [Quiz](02-giving-models-knowledge/quiz.md) · [Projects](02-giving-models-knowledge/challenges.md) |
| [3 · Giving models capabilities](03-giving-models-capabilities/README.md) | 07–12 · [Tools](https://en.wikipedia.org/wiki/Large_language_model#Tool_use), loops, memory, constraints and skills | [Exercises](03-giving-models-capabilities/exercises.md) · [Quiz](03-giving-models-capabilities/quiz.md) · [Projects](03-giving-models-capabilities/challenges.md) |
| [4 · Engineering reliable systems](04-reliable-systems/README.md) | 13–17 · [Evals](https://en.wikipedia.org/wiki/Large_language_model#Evaluation), [tracing](https://en.wikipedia.org/wiki/Observability_(software)#Traces), performance and [coding agents](https://en.wikipedia.org/wiki/AI_coding_agent) | [Exercises](04-reliable-systems/exercises.md) · [Quiz](04-reliable-systems/quiz.md) · [Projects](04-reliable-systems/challenges.md) |
| [5 · Independent exploration](05-independent-exploration/README.md) | 18–20 · [Multiple agents](https://en.wikipedia.org/wiki/Multi-agent_system), model adaptation and local serving | [Exercises](05-independent-exploration/exercises.md) · [Quiz](05-independent-exploration/quiz.md) · [Projects](05-independent-exploration/challenges.md) |

Phases 1–4 form the core sequence. Phase 5 is optional. Pick whichever topic addresses a limitation you measured. You can jump to [local inference](05-independent-exploration/20-local-inference/README.md) early if you want to run the API example locally. For hands-on video companions, [DeepLearning.AI's short courses](https://www.deeplearning.ai/short-courses/) pair well with individual lessons.

[7 AI Terms You Need to Know: Agents, RAG, ASI & More (IBM Technology)](https://www.youtube.com/watch?v=VSFuqMh4hus)

[Essential Skills for Becoming an AI Engineer (IBM Technology)](https://www.youtube.com/watch?v=XN3xNJvWXsc)

## One project you can grow across phases

1. **Ask a [CLI](https://en.wikipedia.org/wiki/Command-line_interface)** who owns a service. Start with a fictional catalog and handle unknown owners explicitly.
2. **Give it evidence.** Index incident notes, then use a graph to find indirect dependencies and cite the path.
3. **Let it investigate.** Serve the catalog over [MCP](https://en.wikipedia.org/wiki/Model_Context_Protocol). Give the [agent](https://en.wikipedia.org/wiki/AI_agent) a read-only tool budget and a way to resume after a failed lookup.
4. **Test a release.** Replay historical incidents, trace the first wrong decision and compare quality, cost and [latency](https://en.wikipedia.org/wiki/Latency_(engineering)) before shipping changes.
5. **Try one alternative.** Test local inference or parallel investigators on the same [fixtures](https://en.wikipedia.org/wiki/Test_fixture). Keep the simpler version if the extra work does not pay off.

Every lesson ends with a link to a one-page [exercise sheet](exercise-sheets/README.md). Hand it in to your [tutor](tutor/README.md) and you get points out of 20. The project pages also offer independent challenges. The examples use fictional data. Paper exercises and quizzes need no [API key](https://en.wikipedia.org/wiki/API_key). Live projects may require a model, a database or a tool server. No service is installed by these notes.

## Look up a symptom

| What is going wrong? | Where to look | Key idea |
| --- | --- | --- |
| The assistant makes different guesses about an unknown team. | [LLM fundamentals](01-understanding-llms/01-llm-fundamentals/README.md) | Inspect what the model can see and how it chooses [tokens](https://en.wikipedia.org/wiki/Large_language_model#Tokenization). |
| A valid [JSON](https://en.wikipedia.org/wiki/JSON) response contains an invented owner. | [LLM APIs, structured outputs and tool calls](01-understanding-llms/02-llm-apis/README.md) | Separate parsing, validation and factual support. |
| An important correction disappears from the conversation. | [Prompt and context engineering](01-understanding-llms/03-prompt-and-context-engineering/README.md) | Choose the evidence and instructions for the next turn. |
| Users ask the same question in different words. | [Embeddings and vector search](01-understanding-llms/04-embeddings-and-vector-search/README.md) | Compare lexical matching with vector similarity. |
| The retrieved sentence leaves out the exception to a rule. | [RAG, chunking and reranking](02-giving-models-knowledge/05-rag/README.md) | Adjust chunk boundaries and check evidence [recall](https://en.wikipedia.org/wiki/Precision_and_recall). |
| Search finds relevant text but misses the connection between facts. | [GraphRAG with Neo4j](02-giving-models-knowledge/06-graphrag-neo4j/README.md) | Retrieve a path that supports the answer. |
| Every new AI client needs its own integration with the same backend. | [MCP](03-giving-models-capabilities/07-mcp/README.md) | Give clients a common way to discover and call tools. |
| You only know what to investigate after seeing the last result. | [Agents](03-giving-models-capabilities/08-agents/README.md) and [the agentic loop](03-giving-models-capabilities/08-agents/README.md#the-agentic-loop) | Let a model choose the next step from observations. |
| A restart repeats an operation that may already have succeeded. | [Memory and state management](03-giving-models-capabilities/09-memory-and-state/README.md) | Reconcile pending external effects against durable state. |
| A convincing demo loops, overspends, or claims success after a failed call. | [Harnesses](03-giving-models-capabilities/10-harnesses/README.md) | Put limits and verification in the program running the model. |
| The model can propose actions the user never authorized. | [Guardrails](03-giving-models-capabilities/11-guardrails/README.md) | Check the exact action before it can have an effect. |
| Every new session needs the same briefing or procedure. | [SKILL.md and CLAUDE.md](03-giving-models-capabilities/12-skills-and-claude-md/README.md) | Separate project context from task-specific instructions. |
| The new version looks better in a demo. Will it work on the cases we care about? | [Evals and regression tests](04-reliable-systems/13-evals/README.md) | Compare behavior on the same cases with explicit pass criteria. |
| A run is slow or wrong and the final output hides the reason. | [Observability and debugging](04-reliable-systems/14-observability/README.md) | Compare spans and find the first divergence. |
| A cheaper model costs more per completed task. | [Caching, latency and cost](04-reliable-systems/15-performance-and-cost/README.md) | Measure failures, retries and reuse. |
| The agent works on a demo but fails on messy inputs, costs too much or repeats itself. | [Agent best practices](04-reliable-systems/16-agent-best-practices/README.md) | Locate the first failure and measure a targeted fix. |
| A coding agent hands you a plausible patch. How do you know it solves the right problem? | [Agentic engineering](04-reliable-systems/17-agentic-engineering/README.md) | Specify the behavior, delegate a bounded change and verify it independently. |
| One investigator gets overwhelmed by independent branches. | [Multi-agent architectures](05-independent-exploration/18-multi-agent-systems/README.md) | Compare bounded workers against simpler parallel reads. |
| The same stable classification rule keeps failing. | [Fine-tuning, LoRA and distillation](05-independent-exploration/19-fine-tuning/README.md) | Compare a prompt baseline with supervised adaptation. |
| A local model fits on disk but runs out of memory. | [Local inference and deployment](05-independent-exploration/20-local-inference/README.md) | Budget for activations, cached state and concurrency. |

## How they fit together

*This map uses terms from later lessons. Skim it now and come back after Phase 3.*

Take the question from the running example. **Registration started timing out at 10:00. Which team should we contact first, and why?**

- **CLAUDE.md** says the project records incident times in UTC and names services by catalog ID.
- **SKILL.md** describes how to investigate an outage and report uncertainty.
- **The agent** chooses to check recent changes, then asks for latency data when it finds a candidate.
- **The [harness](https://en.wikipedia.org/wiki/Agent_harness)** checks permissions and budgets, runs each approved call, and records the results.
- **[Guardrails](https://en.wikipedia.org/wiki/AI_guardrails)** allow a catalog lookup but prevent a recommendation request from turning into a production rollback.
- **MCP** carries the requests between the application and a tool server.
- **[GraphRAG](https://en.wikipedia.org/wiki/GraphRAG)** supplies evidence that registration indirectly depends on a recently changed service. The model uses that evidence in its answer.
- **Evals** replay the incident with one fact changed. If that deployment happened after the outage, does the answer change?

**Two engineering perspectives** — Use [agent best practices](04-reliable-systems/16-agent-best-practices/README.md) when designing the incident assistant. Use [agentic engineering](04-reliable-systems/17-agentic-engineering/README.md) when working with a coding agent to fix that assistant's time-window bug.

These pieces are independent. If the question is always “who owns service X?”, a single catalog lookup is enough. Add a layer when you can name the failure it fixes.

**A useful debugging question** — At what point did the system first lose the information, authority, or time it needed to answer correctly?

## Study without rereading

1. **Predict.** Each note opens with a question. Commit to an answer before scrolling.
2. **Trace.** Close the note and reconstruct one request from input to output. Name the first place it could fail.
3. **Test.** Try the questions at the end before opening the worked answers. Each note also includes a test for the system itself.
4. **Break it.** Run the matching [starter script](starters/README.md), delete one safeguard and predict what fails before you rerun it.
5. **Transfer.** Tomorrow, try the same reasoning on another system. For example, replace the outage with a coding assistant that claims it fixed a failing test.

For an oral review, give an assistant [dev_tutor.md](dev_tutor.md) and the relevant note. Try *“Grill me on why an agent needs a harness. One question at a time. Let me write the code.”* The tutor tracks which concepts you can defend and which need another attempt.

For a host that supports the [Agent Skills format](https://agentskills.io/specification), copy `dev_tutor.md` to `dev-tutor/SKILL.md` inside its skills directory. For a chat assistant, paste the [Markdown](https://en.wikipedia.org/wiki/Markdown) body into custom instructions or attach it and ask the assistant to follow it.
