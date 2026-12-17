import shutil

import pytest

from medrecords.ingestion.models import ReadMethod
from medrecords.ingestion.text_extract import extract_pages

needs_tesseract = pytest.mark.skipif(
    shutil.which("tesseract") is None, reason="Tesseract is not installed"
)


def test_single_page_report_uses_text_layer(fixtures_dir):
    pages = extract_pages(fixtures_dir / "lab_report_01.pdf")

    assert len(pages) == 1
    assert pages[0].page == 1
    assert pages[0].method == ReadMethod.PDF
    assert "HbA1c" in pages[0].text
    assert "Troponin I" in pages[0].text


# Reading the multi-page report also reads page 3, which is a picture and needs OCR.
@needs_tesseract
def test_multipage_report_pages_are_numbered(fixtures_dir):
    pages = extract_pages(fixtures_dir / "lab_report_02_multipage.pdf")

    assert [p.page for p in pages] == [1, 2, 3]


@needs_tesseract
def test_digital_pages_use_text_layer(fixtures_dir):
    pages = extract_pages(fixtures_dir / "lab_report_02_multipage.pdf")

    assert pages[0].method == ReadMethod.PDF
    assert "Haemoglobin" in pages[0].text
    assert pages[1].method == ReadMethod.PDF
    assert "Triglycerides" in pages[1].text


@needs_tesseract
def test_picture_on_page_is_read_with_ocr(fixtures_dir):
    page3 = extract_pages(fixtures_dir / "lab_report_02_multipage.pdf")[2]

    assert page3.method == ReadMethod.MIXED
    assert "Greenleaf Sample Laboratory" in page3.text  # from the text layer
    assert "Urine Glucose" in page3.text  # from OCR of the picture
    assert "Urine Protein Trace" in page3.text  # the table row stays on one line
