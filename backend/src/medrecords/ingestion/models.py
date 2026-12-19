from datetime import date, datetime
from enum import StrEnum
from pathlib import Path

from pydantic import BaseModel, Field


class ReadMethod(StrEnum):
    PDF = "pdf"
    OCR = "ocr"
    MIXED = "mixed"  # text layer plus OCR of pictures on the page


class DocType(StrEnum):
    LAB_REPORT = "lab_report"
    IMAGING_REPORT = "imaging_report"
    PRESCRIPTION = "prescription"
    DISCHARGE_SUMMARY = "discharge_summary"
    MEDICAL_BILL = "medical_bill"
    PHARMACY_BILL = "pharmacy_bill"
    UNKNOWN = "unknown"


class Classification(BaseModel):
    """One row per classified document. `model_dump()` gives the columns to save."""

    document_id: str = Field(description="SHA-256 of the file bytes, same as StoredFile")
    doc_type: DocType
    confidence: float = Field(ge=0, le=1)
    reason: str = Field(default="", description="Short reason from the model, for debugging")
    model: str | None = Field(description="LLM that answered; None if no LLM was called")
    classified_at: datetime = Field(description="UTC")


class StoredFile(BaseModel):
    document_id: str = Field(description="SHA-256 of the file bytes")
    original_name: str
    path: Path
    size_bytes: int = Field(ge=0)


class PageText(BaseModel):
    page: int = Field(ge=1)
    text: str
    method: ReadMethod


class SourceRef(BaseModel):
    page: int = Field(ge=1, description="Page number, starting at 1")
    cited_text: str = Field(
        max_length=200, description="Exact words copied from the page that support this value"
    )


class LabResult(BaseModel):
    test_name: str
    value_txt: str
    value: float | None = None
    unit: str | None = None
    reference_range: str | None = None
    result_date: date | None = None
    source: SourceRef


class Medication(BaseModel):
    name: str = Field(description="Medicine name as written, e.g. 'Metformin'")
    strength: str | None = Field(
        default=None, description="Dose per unit as written, e.g. '500 mg'"
    )
    form: str | None = Field(
        default=None, description="Tablet, capsule, syrup, injection... if written"
    )
    frequency: str | None = Field(
        default=None, description="How often, exactly as written, e.g. '1-0-1', 'BD', 'SOS'"
    )
    timing: str | None = Field(default=None, description="Before or after food, if written")
    duration: str | None = Field(
        default=None, description="How long, as written, e.g. '3 months'. Empty for SOS"
    )
    prescribed_on: date | None = Field(default=None, description="Date on the prescription")
    source: SourceRef


class IngestionResult(BaseModel):
    file: StoredFile
    doc_type: DocType
    pages: list[PageText]
    lab_results: list[LabResult] = []
    medications: list[Medication] = []
