from fastapi import FastAPI
from uuid import UUID

from app.config import settings
from app.db import check_database
from app.ingestion import ingest_project_artifacts
from app.ollama import check_ollama
from app.search import SearchRequest, search_project_chunks

app = FastAPI(title=settings.app_name)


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


@app.post("/api/projects/{project_id}/search")
async def search_project(project_id: UUID, request: SearchRequest) -> dict:
    result = await search_project_chunks(project_id, request)
    return {
        "status": "ok",
        **result,
    }
