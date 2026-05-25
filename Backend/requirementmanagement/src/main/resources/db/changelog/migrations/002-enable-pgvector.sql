--liquibase formatted sql

--changeset ai-service:002-enable-pgvector dbms:postgresql
CREATE EXTENSION IF NOT EXISTS vector;
