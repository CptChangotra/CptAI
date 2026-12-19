"""Optional authoring step. Run python3 frontend/sync.py beside the original course."""
import json
from pathlib import Path
import shutil

site = Path(__file__).resolve().parent
root = site.parent
files = [root / "index.md", root / "dev_tutor.md", root / "tutor/README.md"]
for phase in sorted(root.glob("0[1-5]-*")):
    files += sorted(phase.glob("*.md"))
    files += sorted(phase.glob("*/README.md"))
docs = {file.relative_to(root).as_posix(): file.read_text(encoding="utf-8") for file in files}
if len(docs) != 43:
    raise ValueError("Expected 20 topics and 23 supporting pages in the parent directory.")
(site / "course.js").write_text("const course = " + json.dumps(docs, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
for name in ["AI-Engineering-Tutor.md", "ai-engineering-tutor.zip", "phase-uploads.zip", "instructions.md"]:
    shutil.copyfile(root / "tutor" / name, site / "downloads" / name)
for name in ["AI-Engineering-Tutor.md", "instructions.md"]:
    if (root / "tutor" / name).read_bytes() != (site / "downloads" / name).read_bytes():
        raise ValueError(f"{name} drifted between tutor/ and frontend/downloads/")
