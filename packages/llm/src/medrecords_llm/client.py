"""Talk to any LLM. Classification only needs `Complete`: (system, user) -> reply text.

Groq, OpenRouter, Ollama, OpenAI, Together... all speak the OpenAI chat API, so one
class covers them. For a provider with a different API (e.g. Anthropic), write another
class with a `model` attribute and the same `__call__`, and pass that instead.
"""

import os
from dataclasses import dataclass, field
from typing import Protocol

import httpx


class Complete(Protocol):
    model: str  # saved next to results, so you know which model produced them

    def __call__(self, system: str, user: str) -> str: ...


BASE_URLS = {
    "groq": "https://api.groq.com/openai/v1",
    "openrouter": "https://openrouter.ai/api/v1",
}


@dataclass(frozen=True)
class OpenAICompatible:
    base_url: str
    api_key: str = field(repr=False)
    model: str
    timeout: float = 60

    def __call__(self, system: str, user: str) -> str:
        response = httpx.post(
            f"{self.base_url.rstrip('/')}/chat/completions",
            headers={"Authorization": f"Bearer {self.api_key}"},
            json={
                "model": self.model,
                "temperature": 0,
                "response_format": {"type": "json_object"},
                "messages": [
                    {"role": "system", "content": system},
                    {"role": "user", "content": user},
                ],
            },
            timeout=self.timeout,
        )
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"] or ""


def from_env() -> Complete:
    """LLM_PROVIDER (groq | openrouter) or LLM_BASE_URL, plus LLM_API_KEY and LLM_MODEL."""
    provider = os.environ.get("LLM_PROVIDER", "groq")
    base_url = os.environ.get("LLM_BASE_URL") or BASE_URLS[provider]
    return OpenAICompatible(base_url, os.environ["LLM_API_KEY"], os.environ["LLM_MODEL"])
