CREATE
EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE project
(
    id          UUID PRIMARY KEY      DEFAULT gen_random_uuid(),
    name        VARCHAR(255) NOT NULL,
    project_key VARCHAR(50)  NOT NULL UNIQUE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT chk_project_name_not_blank
        CHECK (length(trim(name)) > 0),

    CONSTRAINT chk_project_key_not_blank
        CHECK (length(trim(project_key)) > 0)
);

CREATE TABLE artifact_type
(
    id                   UUID PRIMARY KEY      DEFAULT gen_random_uuid(),
    project_id           UUID         NOT NULL REFERENCES project (id) ON DELETE CASCADE,

    name                 VARCHAR(100) NOT NULL,
    prefix               VARCHAR(20)  NOT NULL,
    next_artifact_number INTEGER      NOT NULL DEFAULT 1,

    system_type          BOOLEAN      NOT NULL DEFAULT false,
    created_at           TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT uq_artifact_type_project_name
        UNIQUE (project_id, name),

    CONSTRAINT uq_artifact_type_project_prefix
        UNIQUE (project_id, prefix),

    CONSTRAINT chk_artifact_type_name_not_blank
        CHECK (length(trim(name)) > 0),

    CONSTRAINT chk_artifact_type_prefix_not_blank
        CHECK (length(trim(prefix)) > 0),

    CONSTRAINT chk_artifact_type_next_artifact_number_positive
        CHECK (next_artifact_number > 0)
);

CREATE TABLE artifact
(
    id               UUID PRIMARY KEY      DEFAULT gen_random_uuid(),
    project_id       UUID         NOT NULL REFERENCES project (id) ON DELETE CASCADE,
    artifact_type_id UUID         NOT NULL REFERENCES artifact_type (id) ON DELETE RESTRICT,

    artifact_number  INTEGER      NOT NULL,
    title            VARCHAR(500) NOT NULL,

    created_at       TIMESTAMPTZ  NOT NULL DEFAULT now(),
    modified_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    created_by       VARCHAR(255),

    CONSTRAINT uq_artifact_project_type_number
        UNIQUE (project_id, artifact_type_id, artifact_number),

    CONSTRAINT chk_artifact_number_positive
        CHECK (artifact_number > 0),

    CONSTRAINT chk_artifact_title_not_blank
        CHECK (length(trim(title)) > 0)
);

CREATE
OR REPLACE FUNCTION set_artifact_modified_at()
RETURNS trigger AS $$
BEGIN
    NEW.modified_at
= now();
RETURN NEW;
END;
$$
LANGUAGE plpgsql;

CREATE TRIGGER trg_artifact_set_modified_at
    BEFORE UPDATE
    ON artifact
    FOR EACH ROW
    EXECUTE FUNCTION set_artifact_modified_at();

CREATE TABLE artifact_field_definition
(
    id               UUID PRIMARY KEY      DEFAULT gen_random_uuid(),
    artifact_type_id UUID         NOT NULL REFERENCES artifact_type (id) ON DELETE CASCADE,

    field_key        VARCHAR(100) NOT NULL,
    display_name     VARCHAR(255) NOT NULL,
    field_type       VARCHAR(50)  NOT NULL,

    required         BOOLEAN      NOT NULL DEFAULT false,
    system_field     BOOLEAN      NOT NULL DEFAULT false,
    sort_order       INTEGER      NOT NULL DEFAULT 0,

    CONSTRAINT uq_artifact_field_definition_type_key
        UNIQUE (artifact_type_id, field_key),

    CONSTRAINT chk_artifact_field_definition_field_key_not_blank
        CHECK (length(trim(field_key)) > 0),

    CONSTRAINT chk_artifact_field_definition_display_name_not_blank
        CHECK (length(trim(display_name)) > 0)
);

CREATE TABLE artifact_field_option
(
    id                  UUID PRIMARY KEY      DEFAULT gen_random_uuid(),
    field_definition_id UUID         NOT NULL REFERENCES artifact_field_definition (id) ON DELETE CASCADE,

    option_key          VARCHAR(100) NOT NULL,
    display_name        VARCHAR(255) NOT NULL,
    sort_order          INTEGER      NOT NULL DEFAULT 0,

    CONSTRAINT uq_artifact_field_option_definition_key
        UNIQUE (field_definition_id, option_key),

    CONSTRAINT chk_artifact_field_option_key_not_blank
        CHECK (length(trim(option_key)) > 0),

    CONSTRAINT chk_artifact_field_option_display_name_not_blank
        CHECK (length(trim(display_name)) > 0)
);

CREATE TABLE artifact_field_value
(
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    artifact_id         UUID  NOT NULL REFERENCES artifact (id) ON DELETE CASCADE,
    field_definition_id UUID  NOT NULL REFERENCES artifact_field_definition (id) ON DELETE CASCADE,
    value               JSONB NOT NULL,

    CONSTRAINT uq_artifact_field_value_artifact_definition
        UNIQUE (artifact_id, field_definition_id),

    CONSTRAINT chk_artifact_field_value_not_json_null
        CHECK (value <> 'null'::jsonb
)
    );

CREATE TABLE relationship_type
(
    id            UUID PRIMARY KEY      DEFAULT gen_random_uuid(),
    project_id    UUID         NOT NULL REFERENCES project (id) ON DELETE CASCADE,

    name          VARCHAR(100) NOT NULL,
    forward_label VARCHAR(100) NOT NULL,
    reverse_label VARCHAR(100) NOT NULL,

    directional   BOOLEAN      NOT NULL DEFAULT true,
    system_type   BOOLEAN      NOT NULL DEFAULT false,

    CONSTRAINT uq_relationship_type_project_name
        UNIQUE (project_id, name),

    CONSTRAINT chk_relationship_type_name_not_blank
        CHECK (length(trim(name)) > 0),

    CONSTRAINT chk_relationship_type_forward_label_not_blank
        CHECK (length(trim(forward_label)) > 0),

    CONSTRAINT chk_relationship_type_reverse_label_not_blank
        CHECK (length(trim(reverse_label)) > 0)
);

CREATE TABLE artifact_relationship
(
    id                   UUID PRIMARY KEY     DEFAULT gen_random_uuid(),
    project_id           UUID        NOT NULL REFERENCES project (id) ON DELETE CASCADE,

    source_artifact_id   UUID        NOT NULL REFERENCES artifact (id) ON DELETE CASCADE,
    target_artifact_id   UUID        NOT NULL REFERENCES artifact (id) ON DELETE CASCADE,
    relationship_type_id UUID        NOT NULL REFERENCES relationship_type (id) ON DELETE RESTRICT,

    created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by           VARCHAR(255),

    CONSTRAINT uq_artifact_relationship_source_target_type
        UNIQUE (source_artifact_id, target_artifact_id, relationship_type_id),

    CONSTRAINT chk_artifact_relationship_not_self
        CHECK (source_artifact_id <> target_artifact_id)
);

CREATE INDEX idx_artifact_project_id
    ON artifact (project_id);

CREATE INDEX idx_artifact_relationship_source_artifact_id
    ON artifact_relationship (source_artifact_id);

CREATE INDEX idx_artifact_relationship_target_artifact_id
    ON artifact_relationship (target_artifact_id);
