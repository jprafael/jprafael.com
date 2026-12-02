PYTHON ?= python3

.PHONY: pdf pdf-detailed pdf-condensed

# Render both variants from index.html. Requires Chrome or Chromium;
# set CHROME_BIN to override browser discovery.
pdf:
	$(PYTHON) scripts/generate_pdf.py

pdf-detailed:
	$(PYTHON) scripts/generate_pdf.py --variant detailed

pdf-condensed:
	$(PYTHON) scripts/generate_pdf.py --variant condensed
