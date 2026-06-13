"""
Wrapper centralizzato per le chiamate all'LLM.
Tutto il codice che chiama l'AI deve passare da qui: parsing robusto, retry, logging.
"""
import json
import logging
import re
import time
from typing import Any, Optional, Type

from openai import OpenAI
from pydantic import BaseModel, ValidationError

from app.config import settings

logger = logging.getLogger(__name__)


def _extract_json(text: str) -> str:
    """Estrae il primo blocco JSON valido da una stringa, rimuovendo code fence e testo circostante."""
    text = text.strip()

    # Rimuovi code fence ```json ... ``` o ``` ... ```
    fence = re.match(r"^```(?:json)?\s*([\s\S]*?)```\s*$", text)
    if fence:
        text = fence.group(1).strip()

    # Se non è ancora JSON, cerca il primo { o [ e l'ultimo } o ]
    if not (text.startswith("{") or text.startswith("[")):
        match = re.search(r"(\{[\s\S]*\}|\[[\s\S]*\])", text)
        if match:
            text = match.group(1)

    return text


def _validate(data: Any, schema: Optional[Type[BaseModel]]) -> Any:
    if schema is None:
        return data
    if isinstance(data, list):
        return [schema.model_validate(item).model_dump() for item in data]
    return schema.model_validate(data).model_dump()


def generate_json(
    messages: list[dict],
    *,
    schema: Optional[Type[BaseModel]] = None,
    temperature: float = 0.7,
    max_retries: int = 2,
) -> Any:
    """
    Chiama l'LLM e restituisce l'output come dict/list Python.
    - Estrae JSON anche da risposte con code fence o testo introduttivo.
    - Valida contro `schema` Pydantic se fornito.
    - Riprova fino a `max_retries` volte in caso di parse/validazione fallita.
    - Logga modello, token, latenza, esito.
    """
    client = OpenAI(api_key=settings.OPENAI_API_KEY, base_url=settings.OPENAI_BASE_URL)
    model = settings.OPENAI_MODEL

    last_error: Exception = RuntimeError("Nessun tentativo effettuato")

    for attempt in range(max_retries + 1):
        t0 = time.perf_counter()
        try:
            response = client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=temperature,
            )
            latency = time.perf_counter() - t0
            usage = response.usage
            content = response.choices[0].message.content or ""

            logger.debug(
                "LLM call | model=%s | in=%d out=%d | latency=%.2fs | attempt=%d",
                model,
                usage.prompt_tokens if usage else -1,
                usage.completion_tokens if usage else -1,
                latency,
                attempt + 1,
            )

            cleaned = _extract_json(content)
            data = json.loads(cleaned)
            result = _validate(data, schema)
            return result

        except (json.JSONDecodeError, ValidationError, IndexError, KeyError, ValueError) as exc:
            last_error = exc
            latency = time.perf_counter() - t0
            logger.warning(
                "LLM parse/validate error | attempt=%d | latency=%.2fs | error=%s",
                attempt + 1,
                latency,
                exc,
            )
            if attempt < max_retries:
                # Aggiungi un messaggio di retry per guidare il modello
                messages = messages + [
                    {"role": "assistant", "content": content if "content" in dir() else ""},
                    {
                        "role": "user",
                        "content": "La risposta non era JSON valido. Rispondi SOLO con JSON, niente altro.",
                    },
                ]

    raise RuntimeError(f"LLM non ha restituito JSON valido dopo {max_retries+1} tentativi: {last_error}") from last_error


def chat_completion(messages: list[dict], *, temperature: float = 0.7) -> str:
    """Chiamata chat semplice senza parsing JSON. Ritorna la stringa della risposta."""
    client = OpenAI(api_key=settings.OPENAI_API_KEY, base_url=settings.OPENAI_BASE_URL)
    model = settings.OPENAI_MODEL

    t0 = time.perf_counter()
    response = client.chat.completions.create(
        model=model,
        messages=messages,
        temperature=temperature,
    )
    latency = time.perf_counter() - t0
    usage = response.usage
    logger.debug(
        "LLM chat | model=%s | in=%d out=%d | latency=%.2fs",
        model,
        usage.prompt_tokens if usage else -1,
        usage.completion_tokens if usage else -1,
        latency,
    )
    return response.choices[0].message.content.strip()
