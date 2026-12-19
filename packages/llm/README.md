# medrecords-llm

Shared LLM client. A `Complete` is `(system, user) -> reply text`.

Use it from a service in this repo:

```
uv add --editable ../packages/llm
```

```python
from medrecords_llm import from_env

complete = from_env()  # reads LLM_PROVIDER / LLM_BASE_URL, LLM_API_KEY, LLM_MODEL
reply = complete("You are...", "Hello")
```
