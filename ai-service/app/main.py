from fastapi import FastAPI, HTTPException
from uuid import UUID

from app.config import settings
from app.chat import ChatRequest, chat_with_project
from app.db import check_database, get_single_project_id
from app.ingestion import ingest_project_artifacts
from app.ollama import check_ollama
from app.search import SearchRequest, search_project_chunks

app = FastAPI(title=settings.app_name)


def default_project_id() -> UUID:
    try:
        return UUID(get_single_project_id())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/health")
async def health() -> dict:
    database = check_database()
    ollama = await check_ollama()

    return {
        "status": "ok" if database["ok"] and ollama["ok"] else "degraded",
        "database": database,
        "ollama": ollama,
        "config": {
            "chat_model": settings.ai_chat_model,
            "embedding_model": settings.ai_embedding_model,
            "embedding_dimensions": settings.ai_embedding_dimensions,
        },
    }


@app.post("/api/projects/{project_id}/ingest/artifacts")
async def ingest_artifacts(project_id: UUID) -> dict:
    result = await ingest_project_artifacts(project_id)
    return {
        "status": "ok",
        **result,
    }


@app.post("/api/ingest/artifacts")
async def ingest_default_project_artifacts() -> dict:
    project_id = default_project_id()
    result = await ingest_project_artifacts(project_id)
    return {
        "status": "ok",
        "project_id": str(project_id),
        **result,
    }


@app.post("/api/projects/{project_id}/search")
async def search_project(project_id: UUID, request: SearchRequest) -> dict:
    result = await search_project_chunks(project_id, request)
    return {
        "status": "ok",
        **result,
    }


@app.post("/api/search")
async def search_default_project(request: SearchRequest) -> dict:
    project_id = default_project_id()
    result = await search_project_chunks(project_id, request)
    return {
        "status": "ok",
        "project_id": str(project_id),
        **result,
    }


@app.post("/api/projects/{project_id}/chat")
async def chat_project(project_id: UUID, request: ChatRequest) -> dict:
    result = await chat_with_project(project_id, request)
    return {
        "status": "ok",
        **result,
    }


@app.post("/api/chat")
async def chat_default_project(request: ChatRequest) -> dict:
    project_id = default_project_id()
    result = await chat_with_project(project_id, request)
    return {
        "status": "ok",
        "project_id": str(project_id),
        **result,
    }
