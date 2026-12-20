"""Compile every sheet to PDF and pack the LaTeX sources. Needs latexmk and pdflatex.

Run python3 exercise-sheets/build.py after you edit a .tex file or sheet.sty, then
python3 frontend/sync.py so that the tutor files get the new text too.
"""
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

here = Path(__file__).resolve().parent
out = here.parent / "frontend" / "downloads" / "sheets"
out.mkdir(parents=True, exist_ok=True)
sheets = sorted(here.glob("[0-9][0-9]-*.tex"))
env = os.environ | {"SOURCE_DATE_EPOCH": "1767225600", "FORCE_SOURCE_DATE": "1"}  # Reproducible PDFs.

with tempfile.TemporaryDirectory() as tmp:
    for sheet in sheets:
        command = ["latexmk", "-pdf", "-interaction=nonstopmode", "-halt-on-error", f"-outdir={tmp}", sheet.name]
        run = subprocess.run(command, cwd=here, env=env, capture_output=True, encoding="utf-8", errors="replace")
        if run.returncode:
            raise SystemExit(f"{sheet.name} failed\n{run.stdout[-2000:]}")
        log = (Path(tmp) / f"{sheet.stem}.log").read_text(encoding="utf-8", errors="replace")
        for line in log.splitlines():
            if line.startswith("Overfull") or "undefined" in line:
                print(f"{sheet.name}: {line}")
        shutil.copyfile(Path(tmp) / f"{sheet.stem}.pdf", out / f"{sheet.stem}.pdf")

with zipfile.ZipFile(out / "latex-sources.zip", "w") as archive:
    for path in [here / "sheet.sty", *sheets]:
        info = zipfile.ZipInfo(f"exercise-sheets/{path.name}", (2026, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        archive.writestr(info, path.read_text(encoding="utf-8"))
print(f"{len(sheets)} sheets written to {out}")
