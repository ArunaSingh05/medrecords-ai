from pathlib import Path 

import pdfplumber 


from medrecords.ingestion.models import PageText, ReadMethod 

def extract_pages(pdf_path: Path) -> list[PageText]:
    pages = []

    with pdfplumber.open(pdf_path) as pdf:
        for pdf_page in pdf.pages:
            text =  pdf_page.extract_text() or ""

            pages.append(
                PageText(page=pdf_page.page_number, text=text, method=ReadMethod.PDF)
            )

    return pages