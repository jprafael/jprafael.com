PYTHON ?= python3

.PHONY: pdf

# Render index.html using its print stylesheet. Requires Chrome or Chromium;
# set CHROME_BIN to override browser discovery.
pdf:
	$(PYTHON) scripts/generate_pdf.py
