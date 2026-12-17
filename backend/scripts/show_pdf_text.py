import sys
from pathlib import Path

from medrecords.ingestion.text_extract import extract_pages


def main() -> None:
    pdf_path = Path(sys.argv[1])
    for page in extract_pages(pdf_path):
        print(f"===== Page {page.page} ({page.method}) =====")
        print(page.text)


if __name__ == "__main__":
    main()
