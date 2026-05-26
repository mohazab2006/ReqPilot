import httpx

from app.config import settings


async def check_ollama() -> dict:
    try:
        async with httpx.AsyncClient(base_url=settings.ollama_base_url, timeout=2.0) as client:
            response = await client.get("/api/tags")
            response.raise_for_status()
            data = response.json()
    except httpx.HTTPError as exc:
        return {
            "ok": False,
            "error": str(exc),
        }

    models = [model.get("name") for model in data.get("models", [])]
    chat_model_available = settings.ai_chat_model in models
    embedding_model_available = any(
        model == settings.ai_embedding_model
        or model == f"{settings.ai_embedding_model}:latest"
        for model in models
    )

    return {
        "ok": chat_model_available and embedding_model_available,
        "base_url": settings.ollama_base_url,
        "chat_model": settings.ai_chat_model,
        "embedding_model": settings.ai_embedding_model,
        "chat_model_available": chat_model_available,
        "embedding_model_available": embedding_model_available,
        "models_available": models,
    }


async def create_embedding(text: str) -> list[float]:
    async with httpx.AsyncClient(base_url=settings.ollama_base_url, timeout=60.0) as client:
        response = await client.post(
            "/api/embed",
            json={
                "model": settings.ai_embedding_model,
                "input": text,
            },
        )
        if response.status_code == 404:
            response = await client.post(
                "/api/embeddings",
                json={
                    "model": settings.ai_embedding_model,
                    "prompt": text,
                },
            )
        response.raise_for_status()
        data = response.json()

    embeddings = data.get("embeddings")
    embedding = embeddings[0] if isinstance(embeddings, list) and embeddings else None

    if embedding is None:
        embedding = data.get("embedding")

    if not isinstance(embedding, list):
        raise ValueError("Ollama embedding response did not include an embedding list.")

    if len(embedding) != settings.ai_embedding_dimensions:
        raise ValueError(
            f"Expected {settings.ai_embedding_dimensions} embedding dimensions, "
            f"received {len(embedding)}."
        )

    return [float(value) for value in embedding]


async def create_chat_response(messages: list[dict[str, str]]) -> str:
    async with httpx.AsyncClient(base_url=settings.ollama_base_url, timeout=120.0) as client:
        response = await client.post(
            "/api/chat",
            json={
                "model": settings.ai_chat_model,
                "messages": messages,
                "stream": False,
            },
        )
        response.raise_for_status()
        data = response.json()

    message = data.get("message")
    if not isinstance(message, dict):
        raise ValueError("Ollama chat response did not include a message object.")

    content = message.get("content")
    if not isinstance(content, str):
        raise ValueError("Ollama chat response did not include message content.")

    return content.strip()
