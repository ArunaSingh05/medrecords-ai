from pathlib import Path

import pdfplumber
from pdfplumber.page import Page

from medrecords.ingestion.models import PageText, ReadMethod
from medrecords.ingestion.ocr import (
    already_transcribed,
    box_around,
    ocr_region,
    significant_images,
)


def read_page(pdf_page: Page) -> PageText:
    """Read one page: text layer first, OCR only where there are pictures."""
    page_number = pdf_page.page_number
    text = (pdf_page.extract_text() or "").strip()
    pictures = significant_images(pdf_page)

    if pictures:
        box = box_around(pictures)
        if not already_transcribed(pdf_page, box):
            ocr_text = ocr_region(pdf_page, box)
            if not text:
                return PageText(page=page_number, text=ocr_text, method=ReadMethod.OCR)
            if ocr_text:
                # Text layer plus what OCR read from the pictures.
                # Note: OCR text is added at the end, not at the picture's position.
                combined = f"{text}\n\n{ocr_text}"
                return PageText(page=page_number, text=combined, method=ReadMethod.MIXED)

    if not text:
        # No pictures and no text: letters may be drawn as shapes, so OCR the whole page.
        ocr_text = ocr_region(pdf_page, pdf_page.bbox)
        return PageText(page=page_number, text=ocr_text, method=ReadMethod.OCR)

    return PageText(page=page_number, text=text, method=ReadMethod.PDF)


def extract_pages(pdf_path: Path) -> list[PageText]:
    """Read every page of a PDF."""
    with pdfplumber.open(pdf_path) as pdf:
        return [read_page(pdf_page) for pdf_page in pdf.pages]
