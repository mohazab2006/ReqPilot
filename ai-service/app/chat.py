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


GREETING_MESSAGES = {
    "hi",
    "hello",
    "hey",
    "yo",
    "sup",
    "good morning",
    "good afternoon",
    "good evening",
}

HELP_PATTERNS = (
    "what can you do",
    "how can you help",
    "help me",
    "what are you",
)

WORK_PATTERNS = (
    "what are we working on",
    "what we're working on",
    "what we working on",
    "what is due",
    "what's due",
    "what is overdue",
    "what should i work on",
    "what should we work on",
    "next step",
    "next steps",
)

REVIEW_PATTERNS = (
    "review",
    "quality",
    "qa",
    "duplicate",
    "duplicates",
    "traceability",
    "missing",
    "acceptance criteria",
    "test case",
    "test cases",
)

WEAK_ANSWERS = {
    "i don't know",
    "i do not know",
    "idk",
    "unknown",
    "not sure",
    "i'm not sure",
    "i am not sure",
}


def normalize_message(message: str) -> str:
    return " ".join(message.lower().strip().split())


def is_greeting(message: str) -> bool:
    normalized = normalize_message(message).strip("!?., ")
    return normalized in GREETING_MESSAGES


def is_capability_question(message: str) -> bool:
    normalized = normalize_message(message)
    return any(pattern in normalized for pattern in HELP_PATTERNS)


def is_work_summary_question(message: str) -> bool:
    normalized = normalize_message(message)
    return any(pattern in normalized for pattern in WORK_PATTERNS)


def is_review_question(message: str) -> bool:
    normalized = normalize_message(message)
    return any(pattern in normalized for pattern in REVIEW_PATTERNS)


def is_weak_answer(answer: str) -> bool:
    normalized = normalize_message(answer).strip("!?., ")
    return normalized in WEAK_ANSWERS or len(normalized) < 3


def general_assistant_answer(message: str) -> str | None:
    if is_greeting(message):
        return (
            "Hi. I can help with requirements, artifacts, traceability, and project "
            "context. Once artifacts are synced, ask me about project-specific work."
        )

    if is_capability_question(message):
        return (
            "I can answer questions about synced project artifacts, summarize "
            "requirements, explain traceability, and point out possible gaps. I am "
            "advisory only, so I do not directly create, edit, or delete project data."
        )

    return None


def demo_guidance_answer(message: str) -> str:
    if is_work_summary_question(message):
        return (
            "I do not have synced artifact data yet, so I cannot name real due dates "
            "or current work from the project. For the demo, the intended workflow is: "
            "create or load artifacts, define relationships, run Sync AI Context, then "
            "ask me to summarize active work, due items, or traceability gaps."
        )

    if is_review_question(message):
        return (
            "I do not have synced artifact data yet, so I cannot review real project "
            "items. Once artifacts are synced, I can help look for duplicate wording, "
            "missing acceptance criteria, missing traceability links, relationship "
            "suggestions, and possible test cases."
        )

    return (
        "I do not have enough synced artifact data to answer with project-specific "
        "facts yet. The project shell is connected, but the RAG index needs artifact "
        "content first. You can still use the app to create artifacts and relationships, "
        "then run Sync AI Context so I can answer from the indexed project knowledge."
    )


def no_context_answer(message: str) -> str:
    return demo_guidance_answer(message)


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
                "If the context is incomplete, explain what can be answered from the "
                "retrieved context and what data is still missing. Never answer with "
                "only 'I don't know' or 'not sure'. "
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
    general_answer = general_assistant_answer(request.message)
    if general_answer:
        return {
            "message": request.message,
            "answer": general_answer,
            "sources": [],
        }

    search_response = await search_project_chunks(
        project_id,
        SearchRequest(query=request.message, top_k=request.top_k),
    )
    results = search_response["results"]

    if not results:
        return {
            "message": request.message,
            "answer": no_context_answer(request.message),
            "sources": [],
        }

    messages = build_grounded_messages(request.message, results)
    answer = await create_chat_response(messages)
    if is_weak_answer(answer):
        answer = demo_guidance_answer(request.message)

    return {
        "message": request.message,
        "answer": answer,
        "sources": [source_from_result(result) for result in results],
    }
