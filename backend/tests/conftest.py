from pathlib import Path
from types import SimpleNamespace

import pytest

FIXTURES = Path(__file__).parent / "fixtures"


class FakeClient:
    def __init__(self, parsed_output, stop_reason="end_turn"):
        self.calls = []
        self._response = SimpleNamespace(
            parsed_output=parsed_output, stop_reason=stop_reason, stop_details=None
        )
        self.beta = SimpleNamespace(messages=SimpleNamespace(parse=self._parse))

    def _parse(self, **kwargs):
        self.calls.append(kwargs)
        return self._response


@pytest.fixture
def fixtures_dir() -> Path:
    return FIXTURES
