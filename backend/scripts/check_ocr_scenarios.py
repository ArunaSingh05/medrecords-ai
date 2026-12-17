"""Run text extraction + OCR on every scenario PDF and print what happened.

Usage (from backend/):
    uv run python scripts/check_ocr_scenarios.py
    uv run python scripts/check_ocr_scenarios.py --show 04     # also print the text of scenario 04
"""

import sys
import time
from pathlib import Path

from medrecords.ingestion.text_extract import extract_pages

FIXTURES = Path(__file__).parent.parent / "tests" / "fixtures" / "ocr"

# The four table rows every scenario page contains (except the blank page).
ROWS = ["Serum Albumin 4.1", "Uric Acid 6.8", "Calcium 9.6", "Sodium 139"]

# file prefix -> (what the page is, expected method, rows expected, note)
SCENARIOS = {
    "01": ("Digital page", "pdf", 4, ""),
    "02": ("Text header + table picture", "mixed", 4, ""),
    "03": ("Clean full-page scan", "ocr", 4, ""),
    "04": ("Phone photo: tilted, blurry, noisy", "ocr", 4, "check numbers: OCR can drop decimals"),
    "05": ("Scan saved as 12 strips", "ocr", 4, ""),
    "06": ("Digital page with small logo", "pdf", 4, "logo ignored"),
    "07": ("Letters drawn as shapes", "ocr", 4, "whole-page OCR"),
    "08": ("Nearly blank page", "pdf", 0, "no table on this page"),
    "09": ("Scan + hidden text layer", "pdf", 4, "already transcribed: no OCR"),
    "10": ("Faint watermark behind text", "pdf", 4, "watermark skipped: no OCR"),
    "11": ("Picture sticking off the page", "mixed", 4, "only the visible part is read"),
    "12": ("Scan turned sideways", "ocr", 4, "turned upright before OCR"),
}


def main() -> None:
    show = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == "--show" else None
    print(f"{'#':3} {'Scenario':36} {'Method':16} {'Rows':6} {'Time':6} Result")
    print("-" * 100)
    for pdf in sorted(FIXTURES.glob("*.pdf")):
        key = pdf.name[:2]
        name, want_method, want_rows, note = SCENARIOS[key]
        start = time.perf_counter()
        page = extract_pages(pdf)[0]
        seconds = time.perf_counter() - start

        found = sum(row in page.text for row in ROWS)
        repeated = page.text.count("Uric Acid") > 1
        ok = page.method == want_method and found == want_rows and not repeated
        result = "OK" if ok else "CHECK"
        if repeated:
            result += " (text repeated)"
        method = (
            page.method if page.method == want_method else f"{page.method} (want {want_method})"
        )
        rows = f"{found}/{want_rows}"
        print(f"{key:3} {name:36} {method:16} {rows:6} {seconds:4.1f}s  {result}  {note}")

        if show == key:
            print("\n----- text -----\n" + page.text + "\n----------------\n")


if __name__ == "__main__":
    main()
