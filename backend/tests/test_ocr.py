import shutil

import pdfplumber
import pytest

from medrecords.ingestion.ocr import (
    already_transcribed,
    box_around,
    clip_to_page,
    drop_empty_lines,
    ocr_region,
    significant_images,
)

needs_tesseract = pytest.mark.skipif(
    shutil.which("tesseract") is None, reason="Tesseract is not installed"
)


def test_box_around_covers_all_images():
    images = [
        {"x0": 50, "top": 100, "x1": 300, "bottom": 150},
        {"x0": 40, "top": 150, "x1": 320, "bottom": 200},
    ]

    assert box_around(images) == (40, 100, 320, 200)


def test_digital_page_has_no_significant_images(fixtures_dir):
    with pdfplumber.open(fixtures_dir / "lab_report_01.pdf") as pdf:
        assert significant_images(pdf.pages[0]) == []


def test_picture_page_has_one_significant_image(fixtures_dir):
    with pdfplumber.open(fixtures_dir / "lab_report_02_multipage.pdf") as pdf:
        assert len(significant_images(pdf.pages[2])) == 1


def test_clip_to_page_trims_a_box_that_sticks_out(fixtures_dir):
    with pdfplumber.open(fixtures_dir / "lab_report_01.pdf") as pdf:
        page = pdf.pages[0]
        x0, top, x1, bottom = clip_to_page((-10, -10, page.width + 50, page.height + 50), page)

    assert (x0, top) == (0, 0)
    assert (x1, bottom) == (page.width, page.height)


@needs_tesseract
def test_ocr_region_reads_the_picture(fixtures_dir):
    with pdfplumber.open(fixtures_dir / "lab_report_02_multipage.pdf") as pdf:
        page = pdf.pages[2]
        text = ocr_region(page, box_around(significant_images(page)))

    assert "Urine Glucose" in text


def test_drop_empty_lines_keeps_only_lines_with_letters_or_digits():
    assert drop_empty_lines("Sodium 139\n————— =<\n\n  —  \nCalcium 9.6") == (
        "Sodium 139\nCalcium 9.6"
    )


def test_picture_with_hidden_text_counts_as_transcribed(fixtures_dir):
    with pdfplumber.open(fixtures_dir / "ocr" / "09_searchable_scan.pdf") as pdf:
        page = pdf.pages[0]
        assert already_transcribed(page, box_around(significant_images(page)))


def test_table_picture_without_text_is_not_transcribed(fixtures_dir):
    with pdfplumber.open(fixtures_dir / "lab_report_02_multipage.pdf") as pdf:
        page = pdf.pages[2]
        assert not already_transcribed(page, box_around(significant_images(page)))
