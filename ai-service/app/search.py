from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field

from app.config import settings
from app.db import get_connection
from app.ollama import create_embedding
from app.vector import vector_literal


class SearchRequest(BaseModel):
    query: str = Field(min_length=1)
    top_k: int = Field(default=5, ge=1, le=20)


class SearchResult(BaseModel):
    document_id: str
    chunk_id: str
    title: str
    content: str
    source_type: str
    source_id: str | None
    score: float
    metadata: dict[str, Any]


def project_has_indexed_embeddings(project_id: UUID) -> bool:
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT EXISTS (
                    SELECT 1
                    FROM ai_embeddings
                    WHERE project_id = %s
                      AND model = %s
                ) AS has_embeddings
                """,
                (project_id, settings.ai_embedding_model),
            )
            return bool(cursor.fetchone()["has_embeddings"])


async def search_project_chunks(project_id: UUID, request: SearchRequest) -> dict[str, Any]:
    if not project_has_indexed_embeddings(project_id):
        return {
            "query": request.query,
            "top_k": request.top_k,
            "results": [],
        }

    query_embedding = await create_embedding(request.query)
    query_vector = vector_literal(query_embedding)

    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT
                    d.id AS document_id,
                    c.id AS chunk_id,
                    d.title,
                    c.content,
                    d.source_type,
                    d.source_id,
                    d.metadata,
                    1 - (e.embedding <=> %s::vector) AS score
                FROM ai_embeddings e
                JOIN ai_chunks c ON c.id = e.chunk_id
                JOIN ai_documents d ON d.id = c.document_id
                WHERE e.project_id = %s
                  AND c.project_id = %s
                  AND d.project_id = %s
                  AND e.model = %s
                ORDER BY e.embedding <=> %s::vector
                LIMIT %s
                """,
                (
                    query_vector,
                    project_id,
                    project_id,
                    project_id,
                    settings.ai_embedding_model,
                    query_vector,
                    request.top_k,
                ),
            )
            rows = cursor.fetchall()

    results = [
        SearchResult(
            document_id=str(row["document_id"]),
            chunk_id=str(row["chunk_id"]),
            title=row["title"],
            content=row["content"],
            source_type=row["source_type"],
            source_id=str(row["source_id"]) if row["source_id"] else None,
            score=float(row["score"]),
            metadata=row["metadata"] or {},
        ).model_dump()
        for row in rows
    ]

    return {
        "query": request.query,
        "top_k": request.top_k,
        "results": results,
    }
