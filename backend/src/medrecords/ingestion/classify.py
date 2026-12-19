"""Decide what kind of medical document a file is, from its extracted text."""

import hashlib
import sys
from datetime import UTC, datetime
from pathlib import Path

from medrecords_llm import Complete
from pydantic import BaseModel, Field, ValidationError

from medrecords.ingestion.models import Classification, DocType, PageText

# ponytail: classifies from the first pages only; a PDF holding several kinds of
# document (e.g. prescription + bill) gets one label. Classify per page if that shows up.
MAX_CHARS = 6000

DESCRIPTIONS = {
    DocType.LAB_REPORT: "blood, urine or other lab test results with values, units, ranges",
    DocType.IMAGING_REPORT: "X-ray, CT, MRI, ultrasound, ECG, echo or other scan findings",
    DocType.PRESCRIPTION: "doctor's prescription: medicines with dose, frequency, duration",
    DocType.DISCHARGE_SUMMARY: "hospital discharge summary: admission, diagnosis, treatment",
    DocType.MEDICAL_BILL: "hospital, clinic, lab or consultation bill / invoice / receipt",
    DocType.PHARMACY_BILL: "pharmacy / chemist bill listing medicines bought, with prices",
    DocType.UNKNOWN: "none of the above, or not a medical document",
}

SYSTEM = (
    "You classify medical documents. Pick exactly one doc_type:\n"
    + "\n".join(f"- {t.value}: {d}" for t, d in DESCRIPTIONS.items())
    + "\n\nReply with JSON only, no other text:\n"
    '{"doc_type": "<one of the above>", "confidence": <0 to 1>, "reason": "<one short line>"}'
)


class _Reply(BaseModel):
    """What the model must send back; checked before it reaches the record."""

    doc_type: DocType
    confidence: float = Field(ge=0, le=1)
    reason: str = ""


def classify(document_id: str, pages: list[PageText], complete: Complete) -> Classification:
    def record(reply: _Reply, model: str | None) -> Classification:
        return Classification(
            document_id=document_id,
            **reply.model_dump(),
            model=model,
            classified_at=datetime.now(UTC),
        )

    if not any(p.text.strip() for p in pages):
        return record(_Reply(doc_type=DocType.UNKNOWN, confidence=0, reason="no text found"), None)

    text = "\n\n".join(f"--- page {p.page} ---\n{p.text}" for p in pages)[:MAX_CHARS]
    reply = complete(SYSTEM, text)
    # Some models wrap the JSON in ```json fences or add a sentence around it.
    json_part = reply[reply.find("{") : reply.rfind("}") + 1]
    try:
        parsed = _Reply.model_validate_json(json_part)
    except ValidationError:
        parsed = _Reply(
            doc_type=DocType.UNKNOWN, confidence=0, reason=f"unreadable reply: {reply[:200]}"
        )
    return record(parsed, complete.model)


if __name__ == "__main__":
    # Try it: uv run python -m medrecords.ingestion.classify some.pdf
    from medrecords_llm import from_env

    from medrecords.ingestion.text_extract import extract_pages

    pdf = Path(sys.argv[1])
    document_id = hashlib.sha256(pdf.read_bytes()).hexdigest()
    print(classify(document_id, extract_pages(pdf), from_env()).model_dump_json(indent=2))
