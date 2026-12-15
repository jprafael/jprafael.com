PYTHON ?= python3
PORT ?= 8000

.PHONY: serve pdf pdf-detailed pdf-condensed

# Render both variants from index.html. Requires Chrome or Chromium;
# set CHROME_BIN to override browser discovery.
pdf:
	$(PYTHON) scripts/generate_pdf.py

pdf-detailed:
	$(PYTHON) scripts/generate_pdf.py --variant detailed

pdf-condensed:
	$(PYTHON) scripts/generate_pdf.py --variant condensed

# Serve the site at http://localhost:8000; override with PORT=8080.
serve:
	$(PYTHON) -m http.server $(PORT) --bind 127.0.0.1
