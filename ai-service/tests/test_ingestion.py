from uuid import UUID

from app.ingestion import artifact_to_text
from app.vector import vector_literal


def test_artifact_to_text_includes_core_fields_and_custom_fields():
    artifact = {
        "id": UUID("00000000-0000-0000-0000-000000000001"),
        "artifact_type_prefix": "REQ",
        "artifact_number": 7,
        "artifact_type_name": "Requirement",
        "title": "System shall authenticate users",
        "created_by": "pm@example.com",
        "fields": [
            {
                "field_key": "description",
                "display_name": "Description",
                "field_type": "text",
                "value": "Users must sign in before accessing projects.",
            }
        ],
    }

    text = artifact_to_text(artifact)

    assert "Artifact: REQ-7" in text
    assert "Type: Requirement" in text
    assert "Title: System shall authenticate users" in text
    assert "Description (description): Users must sign in before accessing projects." in text


def test_vector_literal_formats_pgvector_input():
    assert vector_literal([1.0, 2.5, -3.0]) == "[1.0,2.5,-3.0]"
