import asyncio
from uuid import UUID

from app import main
from app import search
from app.search import SearchRequest, SearchResult


def test_search_request_defaults_top_k():
    request = SearchRequest(query="login timeout")

    assert request.query == "login timeout"
    assert request.top_k == 5


def test_search_result_serializes_source_id_when_absent():
    result = SearchResult(
        document_id="00000000-0000-0000-0000-000000000001",
        chunk_id="00000000-0000-0000-0000-000000000002",
        title="Authentication",
        content="Artifact: REQ-1",
        source_type="artifact",
        source_id=None,
        score=0.92,
        metadata={"artifact_key": "REQ-1"},
    )

    assert result.model_dump()["source_id"] is None


def test_search_endpoint_returns_project_results(monkeypatch):
    project_id = UUID("00000000-0000-0000-0000-000000000003")

    async def fake_search_project_chunks(received_project_id, request):
        assert received_project_id == project_id
        assert request.query == "login timeout"
        return {
            "query": request.query,
            "top_k": request.top_k,
            "results": [
                {
                    "document_id": "00000000-0000-0000-0000-000000000001",
                    "chunk_id": "00000000-0000-0000-0000-000000000002",
                    "title": "Authentication",
                    "content": "Artifact: REQ-1",
                    "source_type": "artifact",
                    "source_id": None,
                    "score": 0.91,
                    "metadata": {},
                }
            ],
        }

    monkeypatch.setattr(main, "search_project_chunks", fake_search_project_chunks)

    body = asyncio.run(
        main.search_project(project_id, SearchRequest(query="login timeout", top_k=3))
    )

    assert body["status"] == "ok"
    assert body["query"] == "login timeout"
    assert body["top_k"] == 3
    assert body["results"][0]["score"] == 0.91


def test_search_returns_empty_before_embedding_when_project_has_no_index(monkeypatch):
    project_id = UUID("00000000-0000-0000-0000-000000000003")

    monkeypatch.setattr(search, "project_has_indexed_embeddings", lambda received: False)

    async def fail_create_embedding(_text):
        raise AssertionError("Embedding should not be called with no indexed chunks.")

    monkeypatch.setattr(search, "create_embedding", fail_create_embedding)

    body = asyncio.run(
        search.search_project_chunks(project_id, SearchRequest(query="hello", top_k=5))
    )

    assert body == {
        "query": "hello",
        "top_k": 5,
        "results": [],
    }
