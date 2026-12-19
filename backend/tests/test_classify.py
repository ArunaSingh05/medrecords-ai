from medrecords.ingestion.classify import classify
from medrecords.ingestion.models import DocType, PageText, ReadMethod

DOC_ID = "abc123"
PAGES = [PageText(page=1, text="Rx Tab Metformin 500 mg 1-0-1 x 3 months", method=ReadMethod.PDF)]


class FakeLLM:
    model = "fake-model"

    def __init__(self, reply):
        self.reply = reply
        self.calls = []

    def __call__(self, system, user):
        self.calls.append((system, user))
        return self.reply


def test_returns_a_full_record():
    llm = FakeLLM('{"doc_type": "prescription", "confidence": 0.95, "reason": "Rx"}')
    result = classify(DOC_ID, PAGES, llm)

    assert result.document_id == DOC_ID
    assert result.doc_type == DocType.PRESCRIPTION
    assert result.confidence == 0.95
    assert result.reason == "Rx"
    assert result.model == "fake-model"
    assert result.classified_at.tzinfo is not None
    assert "Metformin" in llm.calls[0][1]
    assert "pharmacy_bill" in llm.calls[0][0]  # every type is offered to the model

    row = result.model_dump(mode="json")  # what goes to the db
    assert set(row) == {"document_id", "doc_type", "confidence", "reason", "model", "classified_at"}
    assert row["doc_type"] == "prescription"


def test_json_wrapped_in_fences():
    llm = FakeLLM('Sure:\n```json\n{"doc_type": "medical_bill", "confidence": 0.8}\n```')
    assert classify(DOC_ID, PAGES, llm).doc_type == DocType.MEDICAL_BILL


def test_made_up_type_becomes_unknown():
    result = classify(DOC_ID, PAGES, FakeLLM('{"doc_type": "horoscope", "confidence": 0.9}'))
    assert result.doc_type == DocType.UNKNOWN
    assert result.confidence == 0
    assert result.model == "fake-model"  # still saved: shows which model gave the bad reply


def test_non_json_becomes_unknown():
    assert classify(DOC_ID, PAGES, FakeLLM("It's a prescription")).doc_type == DocType.UNKNOWN


def test_empty_document_skips_the_model():
    llm = FakeLLM("")
    result = classify(DOC_ID, [PageText(page=1, text="  ", method=ReadMethod.OCR)], llm)
    assert result.doc_type == DocType.UNKNOWN
    assert result.model is None
    assert llm.calls == []
