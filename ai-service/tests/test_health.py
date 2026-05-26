import asyncio

from app import main


def test_health_returns_ok_when_dependencies_are_available(monkeypatch):
    monkeypatch.setattr(
        main,
        "check_database",
        lambda: {"ok": True, "pgvector_enabled": True},
    )

    async def fake_check_ollama():
        return {
            "ok": True,
            "base_url": "http://localhost:11434",
            "chat_model": "llama3.2:3b",
            "embedding_model": "nomic-embed-text",
            "chat_model_available": True,
            "embedding_model_available": True,
            "models_available": ["llama3.2:3b", "nomic-embed-text"],
        }

    monkeypatch.setattr(main, "check_ollama", fake_check_ollama)

    body = asyncio.run(main.health())
    assert body["status"] == "ok"
    assert body["database"]["pgvector_enabled"] is True
    assert body["config"]["embedding_dimensions"] == 768


def test_health_returns_degraded_when_dependency_is_unavailable(monkeypatch):
    monkeypatch.setattr(
        main,
        "check_database",
        lambda: {"ok": False, "pgvector_enabled": False, "error": "connection failed"},
    )

    async def fake_check_ollama():
        return {"ok": True}

    monkeypatch.setattr(main, "check_ollama", fake_check_ollama)

    body = asyncio.run(main.health())
    assert body["status"] == "degraded"


def test_health_returns_degraded_when_required_ollama_model_is_missing(monkeypatch):
    monkeypatch.setattr(
        main,
        "check_database",
        lambda: {"ok": True, "pgvector_enabled": True},
    )

    async def fake_check_ollama():
        return {
            "ok": False,
            "chat_model": "llama3.2:3b",
            "embedding_model": "nomic-embed-text",
            "chat_model_available": True,
            "embedding_model_available": False,
            "models_available": ["llama3.2:3b"],
        }

    monkeypatch.setattr(main, "check_ollama", fake_check_ollama)

    body = asyncio.run(main.health())

    assert body["status"] == "degraded"
    assert body["ollama"]["embedding_model_available"] is False
