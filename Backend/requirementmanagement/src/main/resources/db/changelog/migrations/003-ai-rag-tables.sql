--liquibase formatted sql

--changeset ai-service:003-ai-rag-tables dbms:postgresql
CREATE TABLE ai_documents
(
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id   UUID         NOT NULL REFERENCES project (id) ON DELETE CASCADE,
    source_type  VARCHAR(30)  NOT NULL,
    source_id    UUID,
    source_key   VARCHAR(255) NOT NULL,
    title        VARCHAR(500) NOT NULL,
    content_hash VARCHAR(64)  NOT NULL,
    metadata     JSONB        NOT NULL DEFAULT '{}'::jsonb,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT chk_ai_documents_source_type
        CHECK (source_type IN ('artifact', 'upload', 'note')),

    CONSTRAINT chk_ai_documents_source_key_not_blank
        CHECK (length(trim(source_key)) > 0),

    CONSTRAINT chk_ai_documents_title_not_blank
        CHECK (length(trim(title)) > 0),

    CONSTRAINT uq_ai_documents_project_source
        UNIQUE (project_id, source_type, source_key)
);

CREATE TABLE ai_chunks
(
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id     UUID        NOT NULL REFERENCES project (id) ON DELETE CASCADE,
    document_id    UUID        NOT NULL REFERENCES ai_documents (id) ON DELETE CASCADE,
    chunk_index    INTEGER     NOT NULL,
    content        TEXT        NOT NULL,
    token_estimate INTEGER     NOT NULL DEFAULT 0,
    content_hash   VARCHAR(64) NOT NULL,
    metadata       JSONB       NOT NULL DEFAULT '{}'::jsonb,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT chk_ai_chunks_chunk_index_non_negative
        CHECK (chunk_index >= 0),

    CONSTRAINT chk_ai_chunks_content_not_blank
        CHECK (length(trim(content)) > 0),

    CONSTRAINT uq_ai_chunks_document_index
        UNIQUE (document_id, chunk_index)
);

CREATE TABLE ai_embeddings
(
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID        NOT NULL REFERENCES project (id) ON DELETE CASCADE,
    chunk_id   UUID        NOT NULL REFERENCES ai_chunks (id) ON DELETE CASCADE,
    model      VARCHAR(100) NOT NULL,
    dimensions INTEGER     NOT NULL,
    embedding  vector(768) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT chk_ai_embeddings_model_not_blank
        CHECK (length(trim(model)) > 0),

    CONSTRAINT chk_ai_embeddings_dimensions
        CHECK (dimensions = 768),

    CONSTRAINT uq_ai_embeddings_chunk_model
        UNIQUE (chunk_id, model)
);

CREATE INDEX idx_ai_documents_project_id
    ON ai_documents (project_id);

CREATE INDEX idx_ai_chunks_project_id
    ON ai_chunks (project_id);

CREATE INDEX idx_ai_embeddings_project_id
    ON ai_embeddings (project_id);

CREATE INDEX idx_ai_embeddings_embedding_cosine
    ON ai_embeddings
    USING hnsw (embedding vector_cosine_ops);
