"""Behaviour of text extraction + OCR across real-world page types.

Fixtures are synthetic one-page PDFs in tests/fixtures/ocr/. Each contains the same
four-row results table (except the nearly blank page).

Run `uv run python scripts/check_ocr_scenarios.py` to see the same scenarios as a table.
"""

import shutil

import pytest

from medrecords.ingestion.models import ReadMethod
from medrecords.ingestion.text_extract import extract_pages

ROWS = ["Serum Albumin 4.1", "Uric Acid 6.8", "Calcium 9.6", "Sodium 139"]

needs_tesseract = pytest.mark.skipif(
    shutil.which("tesseract") is None, reason="Tesseract is not installed"
)


def read(fixtures_dir, name):
    return extract_pages(fixtures_dir / "ocr" / name)[0]


@pytest.mark.parametrize(
    ("name", "method"),
    [
        pytest.param("01_digital.pdf", ReadMethod.PDF, id="digital"),
        pytest.param("06_digital_with_tiny_logo.pdf", ReadMethod.PDF, id="tiny-logo-ignored"),
        pytest.param(
            "02_mixed_text_and_picture.pdf", ReadMethod.MIXED, id="mixed", marks=needs_tesseract
        ),
        pytest.param(
            "03_full_page_scan.pdf", ReadMethod.OCR, id="full-scan", marks=needs_tesseract
        ),
        pytest.param("04_phone_photo.pdf", ReadMethod.OCR, id="phone-photo", marks=needs_tesseract),
        pytest.param("05_scan_in_strips.pdf", ReadMethod.OCR, id="strips", marks=needs_tesseract),
        pytest.param(
            "07_text_as_vector_shapes.pdf", ReadMethod.OCR, id="vector-text", marks=needs_tesseract
        ),
    ],
)
def test_all_table_rows_are_read(fixtures_dir, name, method):
    page = read(fixtures_dir, name)

    assert page.method == method
    for row in ROWS:
        assert row in page.text


def test_nearly_blank_page_keeps_its_text_and_skips_ocr(fixtures_dir):
    page = read(fixtures_dir, "08_nearly_blank_page.pdf")

    assert page.method == ReadMethod.PDF
    assert "intentionally left blank" in page.text


@needs_tesseract
def test_picture_off_the_page_edge_reads_the_visible_part(fixtures_dir):
    page = read(fixtures_dir, "11_picture_off_page_edge.pdf")

    assert page.method == ReadMethod.MIXED
    assert "Serum Albumin 4.1" in page.text
    assert "3.5 - 5.0" not in page.text  # the Reference column is off the page


@needs_tesseract
@pytest.mark.parametrize(
    "name",
    [
        pytest.param("09_searchable_scan.pdf", id="searchable-scan"),
        pytest.param("10_watermark_background.pdf", id="watermark"),
    ],
)
def test_picture_already_covered_by_text_is_not_read_twice(fixtures_dir, name):
    page = read(fixtures_dir, name)

    assert page.method == ReadMethod.PDF
    assert page.text.count("Uric Acid") == 1
    for row in ROWS:
        assert row in page.text


@needs_tesseract
def test_sideways_scan_is_turned_upright_and_read(fixtures_dir):
    page = read(fixtures_dir, "12_scan_rotated_90.pdf")

    assert page.method == ReadMethod.OCR
    for row in ROWS:
        assert row in page.text


@needs_tesseract
def test_ocr_drops_lines_without_letters_or_digits(fixtures_dir):
    page = read(fixtures_dir, "04_phone_photo.pdf")

    for line in page.text.splitlines():
        assert any(ch.isalnum() for ch in line), f"junk line kept: {line!r}"
