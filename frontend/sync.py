"""Optional authoring step. Run python3 frontend/sync.py beside the original course."""
import json
from pathlib import Path
import runpy
import shutil
import zipfile

site = Path(__file__).resolve().parent
root = site.parent
files = [root / "index.md", root / "glossary.md", root / "dev_tutor.md", root / "tutor/README.md"]
for phase in sorted(root.glob("0[1-5]-*")):
    files += sorted(phase.glob("*.md"))
    files += sorted(phase.glob("*/README.md"))
docs = {file.relative_to(root).as_posix(): file.read_text(encoding="utf-8") for file in files}
if len(docs) != 44:
    raise ValueError("Expected 20 topics and 24 supporting pages in the parent directory.")
(site / "course.js").write_text("const course = " + json.dumps(docs, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
runpy.run_path(str(root / "tutor" / "build.py"))
sheets = sorted((root / "exercise-sheets").glob("[0-9][0-9]-*.md"))
if len(sheets) != 20 or {s.name for s in sheets} != {s.name for s in (root / "exercise-sheets/solutions").glob("*.md")}:
    raise ValueError("Expected 20 exercise sheets, each with a marking key of the same name.")
with zipfile.ZipFile(site / "downloads" / "exercise-sheets.zip", "w") as archive:
    for path in [root / "exercise-sheets/README.md", *sheets]:
        info = zipfile.ZipInfo(f"exercise-sheets/{path.name}", (2026, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        archive.writestr(info, path.read_text(encoding="utf-8"))
for name in ["AI-Engineering-Tutor.md", "ai-engineering-tutor.zip", "phase-uploads.zip", "instructions.md"]:
    shutil.copyfile(root / "tutor" / name, site / "downloads" / name)
for name in ["AI-Engineering-Tutor.md", "instructions.md"]:
    if (root / "tutor" / name).read_bytes() != (site / "downloads" / name).read_bytes():
        raise ValueError(f"{name} drifted between tutor/ and frontend/downloads/")
