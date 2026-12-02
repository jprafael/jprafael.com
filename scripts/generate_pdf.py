#!/usr/bin/env python3
"""Generate detailed and condensed PDFs from the single index.html source.

Requires Chrome or Chromium. Override discovery with CHROME_BIN if needed.
Run from any directory: python3 scripts/generate_pdf.py
Use --variant detailed or --variant condensed to regenerate only one PDF.
Condensed copy lives in index.html's data-cv-summary attributes; its layout is
rendered by scripts/condensed-cv.js and css/condensed.css.
"""

import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
VARIANTS = {
    "detailed": ("joao-rafael-cv.pdf", ""),
    "condensed": ("joao-rafael-cv-two-page.pdf", "?cv=condensed"),
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--variant", choices=("all", *VARIANTS), default="all")
    args = parser.parse_args()
    browser = os.environ.get("CHROME_BIN") or next(
        (path for name in ("google-chrome", "chromium", "chromium-browser")
         if (path := shutil.which(name))), None
    )
    if not browser:
        raise SystemExit("Chrome or Chromium is required. Install one or set CHROME_BIN.")
    variants = VARIANTS if args.variant == "all" else {args.variant: VARIANTS[args.variant]}
    for name, (filename, query) in variants.items():
        output = ROOT / "downloads" / filename
        output.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix="cv-pdf-") as temp_dir:
            generated = Path(temp_dir) / "cv.pdf"
            result = subprocess.run([
                browser,
                "--headless",
                "--disable-gpu",
                "--disable-extensions",
                "--no-pdf-header-footer",
                "--no-first-run",
                *(["--dump-dom"] if name == "condensed" else []),
                f"--user-data-dir={temp_dir}/profile",
                f"--print-to-pdf={generated}",
                (ROOT / "index.html").as_uri() + query,
            ], capture_output=True, text=True, timeout=60)
            if result.returncode or not generated.exists():
                raise SystemExit(f"{name} PDF generation failed:\n{result.stderr}")
            if not generated.read_bytes().startswith(b"%PDF-"):
                raise SystemExit("Browser did not produce a valid PDF.")
            if name == "condensed":
                if 'data-cv-rendered="condensed"' not in result.stdout:
                    raise SystemExit(f"Condensed rendering failed. Check summaries and selected skills.\n{result.stderr}")
                # Poppler is optional; when present, catch content growing past
                # two pages before replacing the downloadable PDF.
                if pdfinfo := shutil.which("pdfinfo"):
                    info = subprocess.check_output([pdfinfo, str(generated)], text=True, timeout=10)
                    pages = next(line.split(":", 1)[1].strip() for line in info.splitlines() if line.startswith("Pages:"))
                    if pages != "2":
                        raise SystemExit(f"Condensed CV is {pages} pages. Shorten its summaries or adjust css/condensed.css.")
            shutil.copyfile(generated, output)
        print(f"Generated {output.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
