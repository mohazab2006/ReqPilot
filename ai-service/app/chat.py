from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field

from app.ollama import create_chat_response
from app.search import SearchRequest, search_project_chunks


class ChatRequest(BaseModel):
    message: str = Field(min_length=1)
    top_k: int = Field(default=5, ge=1, le=20)


class ChatSource(BaseModel):
    document_id: str
    chunk_id: str
    title: str
    source_type: str
    source_id: str | None
    score: float
    metadata: dict[str, Any]


def build_grounded_messages(question: str, results: list[dict[str, Any]]) -> list[dict[str, str]]:
    context_blocks = []
    for index, result in enumerate(results, start=1):
        context_blocks.append(
            "\n".join(
                [
                    f"Source {index}",
                    f"Title: {result['title']}",
                    f"Type: {result['source_type']}",
                    f"Source ID: {result['source_id'] or 'none'}",
                    f"Content: {result['content']}",
                ]
            )
        )

    context = "\n\n".join(context_blocks)

    return [
        {
            "role": "system",
            "content": (
                "You are a project-aware requirements management assistant. "
                "Answer only using the provided project context. "
                "If the context is not enough, say you cannot find enough project context. "
                "Do not create, edit, delete, approve, or claim to modify project data. "
                "Keep answers concise and cite source titles when useful."
            ),
        },
        {
            "role": "user",
            "content": f"Project context:\n{context}\n\nUser question:\n{question}",
        },
    ]


def source_from_result(result: dict[str, Any]) -> dict[str, Any]:
    return ChatSource(
        document_id=result["document_id"],
        chunk_id=result["chunk_id"],
        title=result["title"],
        source_type=result["source_type"],
        source_id=result["source_id"],
        score=result["score"],
        metadata=result["metadata"],
    ).model_dump()


async def chat_with_project(project_id: UUID, request: ChatRequest) -> dict[str, Any]:
    search_response = await search_project_chunks(
        project_id,
        SearchRequest(query=request.message, top_k=request.top_k),
    )
    results = search_response["results"]

    if not results:
        return {
            "message": request.message,
            "answer": "I could not find enough project context to answer that.",
            "sources": [],
        }

    messages = build_grounded_messages(request.message, results)
    answer = await create_chat_response(messages)

    return {
        "message": request.message,
        "answer": answer,
        "sources": [source_from_result(result) for result in results],
    }
