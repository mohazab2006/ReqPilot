import hashlib
import json
from typing import Any
from uuid import UUID

from app.chunking import chunk_text, estimate_tokens
from app.config import settings
from app.db import get_connection
from app.ollama import create_embedding


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def vector_literal(values: list[float]) -> str:
    return "[" + ",".join(str(value) for value in values) + "]"


def load_project_artifacts(project_id: UUID) -> list[dict[str, Any]]:
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT
                    a.id,
                    a.project_id,
                    a.artifact_number,
                    a.title,
                    a.created_at,
                    a.modified_at,
                    a.created_by,
                    at.name AS artifact_type_name,
                    at.prefix AS artifact_type_prefix,
                    COALESCE(
                        jsonb_agg(
                            jsonb_build_object(
                                'field_key', afd.field_key,
                                'display_name', afd.display_name,
                                'field_type', afd.field_type,
                                'value', afv.value
                            )
                            ORDER BY afd.sort_order, afd.display_name
                        ) FILTER (WHERE afd.id IS NOT NULL),
                        '[]'::jsonb
                    ) AS fields
                FROM artifact a
                JOIN artifact_type at ON at.id = a.artifact_type_id
                LEFT JOIN artifact_field_value afv ON afv.artifact_id = a.id
                LEFT JOIN artifact_field_definition afd ON afd.id = afv.field_definition_id
                WHERE a.project_id = %s
                GROUP BY
                    a.id,
                    a.project_id,
                    a.artifact_number,
                    a.title,
                    a.created_at,
                    a.modified_at,
                    a.created_by,
                    at.name,
                    at.prefix
                ORDER BY at.prefix, a.artifact_number
                """,
                (project_id,),
            )
            return list(cursor.fetchall())


def artifact_to_text(artifact: dict[str, Any]) -> str:
    key = f"{artifact['artifact_type_prefix']}-{artifact['artifact_number']}"
    lines = [
        f"Artifact: {key}",
        f"Type: {artifact['artifact_type_name']}",
        f"Title: {artifact['title']}",
    ]

    if artifact.get("created_by"):
        lines.append(f"Created by: {artifact['created_by']}")

    fields = artifact.get("fields") or []
    for field in fields:
        value = field.get("value")
        if value is None:
            continue

        if isinstance(value, (dict, list)):
            value_text = json.dumps(value, sort_keys=True)
        else:
            value_text = str(value)

        lines.append(f"{field['display_name']} ({field['field_key']}): {value_text}")

    return "\n".join(lines)


async def ingest_project_artifacts(project_id: UUID) -> dict[str, Any]:
    artifacts = load_project_artifacts(project_id)
    documents_indexed = 0
    chunks_indexed = 0

    with get_connection() as connection:
        with connection.cursor() as cursor:
            for artifact in artifacts:
                content = artifact_to_text(artifact)
                chunks = chunk_text(content)
                if not chunks:
                    continue

                source_key = f"artifact:{artifact['id']}"
                metadata = {
                    "artifact_number": artifact["artifact_number"],
                    "artifact_type": artifact["artifact_type_name"],
                    "artifact_key": f"{artifact['artifact_type_prefix']}-{artifact['artifact_number']}",
                }

                cursor.execute(
                    """
                    INSERT INTO ai_documents (
                        project_id,
                        source_type,
                        source_id,
                        source_key,
                        title,
                        content_hash,
                        metadata,
                        updated_at
                    )
                    VALUES (%s, 'artifact', %s, %s, %s, %s, %s::jsonb, now())
                    ON CONFLICT (project_id, source_type, source_key)
                    DO UPDATE SET
                        source_id = EXCLUDED.source_id,
                        title = EXCLUDED.title,
                        content_hash = EXCLUDED.content_hash,
                        metadata = EXCLUDED.metadata,
                        updated_at = now()
                    RETURNING id
                    """,
                    (
                        project_id,
                        artifact["id"],
                        source_key,
                        artifact["title"],
                        sha256_text(content),
                        json.dumps(metadata),
                    ),
                )
                document_id = cursor.fetchone()["id"]

                cursor.execute(
                    "DELETE FROM ai_chunks WHERE document_id = %s",
                    (document_id,),
                )

                for index, chunk in enumerate(chunks):
                    embedding = await create_embedding(chunk)

                    cursor.execute(
                        """
                        INSERT INTO ai_chunks (
                            project_id,
                            document_id,
                            chunk_index,
                            content,
                            token_estimate,
                            content_hash,
                            metadata
                        )
                        VALUES (%s, %s, %s, %s, %s, %s, %s::jsonb)
                        RETURNING id
                        """,
                        (
                            project_id,
                            document_id,
                            index,
                            chunk,
                            estimate_tokens(chunk),
                            sha256_text(chunk),
                            json.dumps({"chunk_strategy": "fixed_char_overlap"}),
                        ),
                    )
                    chunk_id = cursor.fetchone()["id"]

                    cursor.execute(
                        """
                        INSERT INTO ai_embeddings (
                            project_id,
                            chunk_id,
                            model,
                            dimensions,
                            embedding
                        )
                        VALUES (%s, %s, %s, %s, %s::vector)
                        """,
                        (
                            project_id,
                            chunk_id,
                            settings.ai_embedding_model,
                            settings.ai_embedding_dimensions,
                            vector_literal(embedding),
                        ),
                    )
                    chunks_indexed += 1

                documents_indexed += 1

        connection.commit()

    return {
        "project_id": str(project_id),
        "artifacts_found": len(artifacts),
        "documents_indexed": documents_indexed,
        "chunks_indexed": chunks_indexed,
        "embedding_model": settings.ai_embedding_model,
    }
