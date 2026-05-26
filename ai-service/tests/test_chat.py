import asyncio
from uuid import UUID

from app import chat, main
from app.chat import ChatRequest


def test_chat_request_defaults_top_k():
    request = ChatRequest(message="What changed in login?")

    assert request.message == "What changed in login?"
    assert request.top_k == 5


def test_build_grounded_messages_includes_context_and_guardrails():
    messages = chat.build_grounded_messages(
        "Which artifacts mention login?",
        [
            {
                "title": "Authentication",
                "source_type": "artifact",
                "source_id": "00000000-0000-0000-0000-000000000001",
                "content": "Artifact: REQ-1\nTitle: Login timeout",
            }
        ],
    )

    assert messages[0]["role"] == "system"
    assert "Do not create, edit, delete" in messages[0]["content"]
    assert messages[1]["role"] == "user"
    assert "Authentication" in messages[1]["content"]
    assert "Which artifacts mention login?" in messages[1]["content"]


def test_chat_with_project_returns_no_context_answer(monkeypatch):
    project_id = UUID("00000000-0000-0000-0000-000000000003")

    async def fake_search_project_chunks(received_project_id, request):
        assert received_project_id == project_id
        assert request.query == "unrelated question"
        return {
            "query": request.query,
            "top_k": request.top_k,
            "results": [],
        }

    monkeypatch.setattr(chat, "search_project_chunks", fake_search_project_chunks)

    result = asyncio.run(
        chat.chat_with_project(project_id, ChatRequest(message="unrelated question"))
    )

    assert "RAG index needs artifact content" in result["answer"]
    assert "Sync AI Context" in result["answer"]
    assert result["sources"] == []


def test_chat_with_project_answers_greeting_without_search(monkeypatch):
    project_id = UUID("00000000-0000-0000-0000-000000000003")

    async def fail_search_project_chunks(_received_project_id, _request):
        raise AssertionError("Greeting should not trigger project search.")

    monkeypatch.setattr(chat, "search_project_chunks", fail_search_project_chunks)

    result = asyncio.run(chat.chat_with_project(project_id, ChatRequest(message="hi")))

    assert "Hi." in result["answer"]
    assert "requirements" in result["answer"]
    assert result["sources"] == []


def test_chat_with_project_explains_missing_work_summary_context(monkeypatch):
    project_id = UUID("00000000-0000-0000-0000-000000000003")

    async def fake_search_project_chunks(received_project_id, request):
        assert received_project_id == project_id
        assert request.query == "what are we working on"
        return {
            "query": request.query,
            "top_k": request.top_k,
            "results": [],
        }

    monkeypatch.setattr(chat, "search_project_chunks", fake_search_project_chunks)

    result = asyncio.run(
        chat.chat_with_project(project_id, ChatRequest(message="what are we working on"))
    )

    assert "intended workflow" in result["answer"]
    assert "Sync AI Context" in result["answer"]
    assert result["sources"] == []


def test_chat_with_project_explains_missing_review_context(monkeypatch):
    project_id = UUID("00000000-0000-0000-0000-000000000003")

    async def fake_search_project_chunks(received_project_id, request):
        assert received_project_id == project_id
        assert request.query == "find duplicate requirements"
        return {
            "query": request.query,
            "top_k": request.top_k,
            "results": [],
        }

    monkeypatch.setattr(chat, "search_project_chunks", fake_search_project_chunks)

    result = asyncio.run(
        chat.chat_with_project(project_id, ChatRequest(message="find duplicate requirements"))
    )

    assert "duplicate wording" in result["answer"]
    assert "missing traceability" in result["answer"]
    assert result["sources"] == []


def test_chat_with_project_replaces_weak_llm_answer(monkeypatch):
    project_id = UUID("00000000-0000-0000-0000-000000000003")

    async def fake_search_project_chunks(_received_project_id, _request):
        return {
            "query": "login timeout",
            "top_k": 5,
            "results": [
                {
                    "document_id": "00000000-0000-0000-0000-000000000001",
                    "chunk_id": "00000000-0000-0000-0000-000000000002",
                    "title": "Authentication",
                    "content": "Artifact: REQ-1\nTitle: Login timeout",
                    "source_type": "artifact",
                    "source_id": None,
                    "score": 0.91,
                    "metadata": {},
                }
            ],
        }

    async def fake_create_chat_response(_messages):
        return "idk"

    monkeypatch.setattr(chat, "search_project_chunks", fake_search_project_chunks)
    monkeypatch.setattr(chat, "create_chat_response", fake_create_chat_response)

    result = asyncio.run(chat.chat_with_project(project_id, ChatRequest(message="login timeout")))

    assert result["answer"] != "idk"
    assert "RAG index needs artifact content" in result["answer"]


def test_chat_with_project_returns_answer_and_sources(monkeypatch):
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
                    "content": "Artifact: REQ-1\nTitle: Login timeout",
                    "source_type": "artifact",
                    "source_id": None,
                    "score": 0.91,
                    "metadata": {"artifact_key": "REQ-1"},
                }
            ],
        }

    async def fake_create_chat_response(messages):
        assert "Login timeout" in messages[1]["content"]
        return "REQ-1 mentions login timeout."

    monkeypatch.setattr(chat, "search_project_chunks", fake_search_project_chunks)
    monkeypatch.setattr(chat, "create_chat_response", fake_create_chat_response)

    result = asyncio.run(chat.chat_with_project(project_id, ChatRequest(message="login timeout")))

    assert result["answer"] == "REQ-1 mentions login timeout."
    assert result["sources"][0]["title"] == "Authentication"
    assert result["sources"][0]["score"] == 0.91


def test_default_chat_endpoint_uses_single_project(monkeypatch):
    project_id = UUID("00000000-0000-0000-0000-000000000003")

    monkeypatch.setattr(main, "get_single_project_id", lambda: str(project_id))

    async def fake_chat_with_project(received_project_id, request):
        assert received_project_id == project_id
        assert request.message == "login timeout"
        return {
            "message": request.message,
            "answer": "REQ-1 mentions login timeout.",
            "sources": [],
        }

    monkeypatch.setattr(main, "chat_with_project", fake_chat_with_project)

    body = asyncio.run(main.chat_default_project(ChatRequest(message="login timeout")))

    assert body["status"] == "ok"
    assert body["project_id"] == str(project_id)
    assert body["answer"] == "REQ-1 mentions login timeout."


def test_default_project_returns_clear_error(monkeypatch):
    monkeypatch.setattr(
        main,
        "get_single_project_id",
        lambda: (_ for _ in ()).throw(ValueError("More than one project exists.")),
    )

    try:
        main.default_project_id()
    except main.HTTPException as exc:
        assert exc.status_code == 400
        assert exc.detail == "More than one project exists."
    else:
        raise AssertionError("Expected HTTPException.")
