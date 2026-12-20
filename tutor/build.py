"""Rebuild the three tutor bundles from the course Markdown. frontend/sync.py runs this.

Reads instructions.md, grading.md, the notes, the exercise sheets and the starter code. Writes AI-Engineering-Tutor.md, ai-engineering-tutor.zip
and phase-uploads.zip. Output is identical for identical input.
"""
from pathlib import Path
import re
import zipfile

here = Path(__file__).resolve().parent
root = here.parent
GITHUB = "https://github.com/CptChangotra/CptAI/blob/main/"
SKILL_HEADER = """---
name: ai-engineering-tutor
description: Guide a learner through the bundled five-phase AI engineering course with one-question-at-a-time tutoring, oral exams, scored quizzes, graded exercise sheets, project defenses and resumable progress. Use when asked to start or resume the course, grill the learner on a topic, grade an exercise sheet, or review their work against the course.
---

"""


def clean(text: str) -> str:
    """Drop Wikipedia links, which cost tokens, and point starter links at GitHub."""
    text = re.sub(r"\[([^\[\]]+)\]\(https://en\.wikipedia\.org/(?:[^()\s]|\([^()\s]*\))*\)", r"\1", text)
    text = re.sub(r"\]\((?:\.\./)*starters/", f"]({GITHUB}starters/", text)
    # Markdown line breaks only. Shell continuations have a space before the backslash.
    return re.sub(r"(?<=\S)\\$", "  ", text, flags=re.M)


def sheet(slug: str) -> str:
    """One exercise sheet with its marking key. The LaTeX stays as it is, minus the preamble."""
    source = (root / f"exercise-sheets/{slug}.tex").read_text(encoding="utf-8")
    body = source.split("\\begin{document}\n")[1].split("\n\\end{document}")[0]
    body = re.sub(r"\n% \\begin\{answer\}\n.*\n% \\end\{answer\}\n", "", body)
    key = (root / f"exercise-sheets/solutions/{slug}.md").read_text(encoding="utf-8")
    title, rest = key.split("\n", 1)
    return f"{title.replace('marking key', 'sheet and marking key')}\n{rest.rstrip()}\n\n## The sheet as handed out\n\n```latex\n{body.strip()}\n```"


def starter(path: str) -> str:
    code = (root / path).read_text(encoding="utf-8").strip()
    return f"# Starter code · {Path(path).name}\n\n```python\n{code}\n```"


def demote(text: str) -> str:
    """Push headings down one level, leaving # comments inside code blocks alone."""
    lines, fenced = [], False
    for line in text.split("\n"):
        if line.startswith("```"):
            fenced = not fenced
        lines.append("#" + line if not fenced and re.match(r"#{1,5} ", line) else line)
    return "\n".join(lines)


instructions = (here / "instructions.md").read_text(encoding="utf-8").strip()
STARTERS = {2: [("RAG", "rag/mini_rag.py")], 3: [("MCP", "mcp/mini_mcp_server.py"), ("AGENT", "agent/mini_agent.py")],
            4: [("EVAL", "evals/mini_eval.py")]}
order = [("ROADMAP", "index.md"), ("GLOSSARY", "glossary.md")]
for phase in sorted(root.glob("0[1-5]-*")):
    n = int(phase.name[:2])
    order.append((f"P{n}", f"{phase.name}/README.md"))
    order += [(f"T{t.name[:2]}", f"{phase.name}/{t.name}/README.md") for t in sorted(phase.glob("[0-9][0-9]-*"))]
    order += [(f"P{n}-{kind.upper()}", f"{phase.name}/{kind}.md") for kind in ("exercises", "quiz", "challenges")]
order += [("GRADING", "tutor/grading.md"), ("DEV-TUTOR", "dev_tutor.md")]
notes = {marker: (path, clean((root / path).read_text(encoding="utf-8")).strip()) for marker, path in order}
phase_of = {marker: int(path[1]) for marker, (path, _) in notes.items() if re.match(r"0[1-5]-", path)}
for topic in [m for m in notes if re.fullmatch(r"T\d\d", m)]:
    slug = Path(notes[topic][0]).parent.name
    notes["S" + topic[1:]] = (f"exercise-sheets/{slug}.md", sheet(slug))
    phase_of["S" + topic[1:]] = phase_of[topic]
for phase, starters in STARTERS.items():
    for name, path in starters:
        notes[f"STARTER-{name}"] = (f"starters/{path}.md", starter(f"starters/{path}"))
        phase_of[f"STARTER-{name}"] = phase


def section(marker: str) -> str:
    path, text = notes[marker]
    return f"# {marker}\n\nSource file — `{path.replace(".py.md", ".py")}`\n\n{demote(text)}"


def bundle(markers: list[str]) -> str:
    title = lambda m: re.search(r"^# (.+)$", notes[m][1], re.M)[1]
    index = "\n".join(f"- [{m} · {title(m)}](#{m.lower()})" for m in markers)
    return "\n\n---\n\n".join([instructions, "## Index\n\n" + index, *map(section, markers)]) + "\n"


def write_zip(name: str, files: dict[str, str]) -> None:
    with zipfile.ZipFile(here / name, "w") as archive:
        for path, text in files.items():
            info = zipfile.ZipInfo(path, (2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            archive.writestr(info, text)


(here / "AI-Engineering-Tutor.md").write_text(bundle(list(notes)), encoding="utf-8")
skill_note = ("In this skill, `GRADING` is `references/tutor/grading.md`, sheets `S01` to `S20` are in "
              "`references/exercise-sheets/` and starter code is in `references/starters/`.")
skill = {"SKILL.md": f"{SKILL_HEADER}{instructions}\n\n{skill_note}\n"}
for path, text in notes.values():
    skill["references/" + ("README.md" if path == "index.md" else path)] = text.replace("index.md", "README.md") + "\n"
write_zip("ai-engineering-tutor.zip", {"ai-engineering-tutor/" + path: text for path, text in skill.items()})
write_zip("phase-uploads.zip", {
    f"Phase-{n}-Tutor.md": bundle([m for m in notes if phase_of.get(m) == n] + ["GRADING"])
    for n in range(1, 6)
})
