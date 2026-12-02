#!/usr/bin/env python3
"""Generate the downloadable CV from index.html and its print stylesheet.

Requires Chrome or Chromium. Override discovery with CHROME_BIN if needed.
Run from any directory: python3 scripts/generate_pdf.py
"""

import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "downloads" / "joao-rafael-cv.pdf"


def main():
    browser = os.environ.get("CHROME_BIN") or next(
        (path for name in ("google-chrome", "chromium", "chromium-browser")
         if (path := shutil.which(name))), None
    )
    if not browser:
        raise SystemExit("Chrome or Chromium is required. Install one or set CHROME_BIN.")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="cv-pdf-") as temp_dir:
        generated = Path(temp_dir) / "cv.pdf"
        result = subprocess.run([
            browser,
            "--headless",
            "--disable-gpu",
            "--disable-extensions",
            "--no-pdf-header-footer",
            "--no-first-run",
            f"--user-data-dir={temp_dir}/profile",
            f"--print-to-pdf={generated}",
            (ROOT / "index.html").as_uri(),
        ], capture_output=True, text=True, timeout=60)
        if result.returncode or not generated.exists():
            raise SystemExit(f"PDF generation failed:\n{result.stderr}")
        if not generated.read_bytes().startswith(b"%PDF-"):
            raise SystemExit("Browser did not produce a valid PDF.")
        shutil.copyfile(generated, OUTPUT)
    print(f"Generated {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
