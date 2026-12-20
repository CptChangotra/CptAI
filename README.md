# CptAI · CaptainAI

A hands-on [AI](https://en.wikipedia.org/wiki/Artificial_intelligence) engineering course for programmers who want to build AI systems and explain why they work. Start with a single model call, build a [command-line](https://en.wikipedia.org/wiki/Command-line_interface) assistant, then give it access to evidence and tools. By the end, you’ll have tests for what happens when the evidence is missing, a tool fails, or the model makes a convincing mistake.

![CptAI](frontend/assets/cptaib.png)

**[Course index](index.md) · [First lesson](01-understanding-llms/01-llm-fundamentals/README.md) · [Glossary](glossary.md) · [Runnable starters](starters/README.md) · [Tutor setup](tutor/README.md) · [Project challenges](01-understanding-llms/challenges.md)**

## Study with a live AI tutor

The course is designed for back-and-forth sessions with an [LLM](https://en.wikipedia.org/wiki/Large_language_model) [chatbot](https://en.wikipedia.org/wiki/Chatbot). The tutor asks you to predict what will happen, challenges your reasoning, and changes one assumption to see whether your explanation still holds.

1. Download the [all-in-one tutor file](tutor/AI-Engineering-Tutor.md) and attach it to a new chat. It contains the course and the tutoring instructions.
2. Send the prompt below. Answer each question before opening the worked solution.
3. After [Topic 02](01-understanding-llms/02-llm-apis/README.md), build the [CLI assistant](01-understanding-llms/challenges.md#1-cli-assistant). Bring your code and a failing test back to the tutor for review.

> Follow the AI Engineering Tutor instructions in the attachment. Start with Topic 01. Ask one question at a time and wait for my answer. If I get it right, change one assumption and make me defend my reasoning. Let me write the code.

If your chatbot supports Agent Skills, you can import the [AI Engineering Tutor skill](tutor/ai-engineering-tutor.zip) instead. For a single topic, pair [Dev Tutor](dev_tutor.md) with the lesson. The [import guide](tutor/README.md) covers smaller uploads and how to resume with a checkpoint.

## What you’ll build

The [roadmap](index.md#roadmap) covers 20 lessons, 25 exercises, 20 [exercise sheets](exercise-sheets/README.md) that the tutor grades, five quizzes, and 15 project challenges. Each project includes acceptance checks you can run against your own implementation.

| Phase | Engineering question | Example project |
| --- | --- | --- |
| [01 · Understanding LLMs](01-understanding-llms/README.md) | How can valid [JSON](https://en.wikipedia.org/wiki/JSON) still contain a wrong answer? | [CLI assistant](01-understanding-llms/challenges.md#1-cli-assistant) |
| [02 · Giving models knowledge](02-giving-models-knowledge/README.md) | What if search finds a rule but misses its exception? | [Chat with your notes](02-giving-models-knowledge/challenges.md#1-chat-with-your-university-notes) |
| [03 · Giving models capabilities](03-giving-models-capabilities/README.md) | Who decides which actions an agent may take? | [MCP server](03-giving-models-capabilities/challenges.md#1-your-own-mcp-server) |
| [04 · Engineering reliable systems](04-reliable-systems/README.md) | How do you know a coding agent actually fixed the bug? | [Coding agent](04-reliable-systems/challenges.md#3-build-your-own-coding-agent) |
| [05 · Independent exploration](05-independent-exploration/README.md) | When is running a model locally worth it? | [Local assistant deployment](05-independent-exploration/challenges.md#3-local-assistant-deployment) |

Phases 1–4 form the core course. Phase 5 is optional. The notes, exercises, and self-graded quizzes work without an [API key](https://en.wikipedia.org/wiki/API_key). Some projects require a model, database, or tool server. Optional hands-on companions from [DeepLearning.AI](https://www.deeplearning.ai/short-courses/) are linked inside matching lessons.

## Use the interactive site

Open [frontend/index.html](frontend/index.html) from a local copy of the repository, or serve the contents of [frontend/](frontend/) as a static site. The site includes interactive diagrams, [full-text search](https://en.wikipedia.org/wiki/Full-text_search), bookmarks, and practice quizzes. Progress stays in your browser. Live tutoring happens in the chatbot you choose.

After editing the course [Markdown](https://en.wikipedia.org/wiki/Markdown), refresh the site from the repository root with [Python 3](https://en.wikipedia.org/wiki/Python_(programming_language)).

```sh
python3 frontend/sync.py
```

This updates the site’s copy of the notes, rebuilds the tutor bundles with [tutor/build.py](tutor/build.py) and copies them to the site’s downloads. After editing an exercise sheet, run `python3 exercise-sheets/build.py` first. That step needs LaTeX.

## License

© 2026 [Vaasu Changotra](https://cptchangotra.github.io). All rights reserved. Built with custom AI tutoring skills and personal study notes; external articles, videos, and third-party libraries remain the property of their respective authors. See [LICENSE](LICENSE) for details.
