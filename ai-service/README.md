# AI Service

FastAPI service for local RAG over project artifacts.

## Phase 1 Features

- `GET /health`
- Postgres connectivity check
- pgvector extension check
- Ollama connectivity check
- Local config through environment variables

## Phase 2 Features

- `POST /api/projects/{project_id}/ingest/artifacts`
- Reads project artifacts from backend-owned tables
- Converts artifacts and custom fields into searchable text
- Chunks artifact text
- Generates embeddings through Ollama
- Writes only to `ai_documents`, `ai_chunks`, and `ai_embeddings`

## Phase 3 Features

- `POST /api/projects/{project_id}/search`
- Embeds a search query through Ollama
- Searches indexed chunks with pgvector cosine similarity
- Returns matching chunks with source document references
- Reads only from `ai_documents`, `ai_chunks`, and `ai_embeddings`

## Phase 4 Features

- `POST /api/chat`
- Retrieves relevant project chunks with semantic search
- Builds a grounded RAG prompt
- Calls the local Ollama chat model
- Returns an answer with source references
- Refuses to invent project facts when no context is found

## Local Setup

From `ai-service/`:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Start Postgres from the backend folder:

```bash
cd ../Backend/requirementmanagement
docker compose -f local-db.yml up -d
```

Start Ollama and pull local models:

```bash
ollama pull llama3.2:3b
ollama pull nomic-embed-text
```

Run the AI service:

```bash
cd ../../ai-service
uvicorn app.main:app --reload --port 8001
```

## Docker Setup

Start Postgres from the backend folder first:

```bash
cd ../Backend/requirementmanagement
docker compose -f local-db.yml up -d
```

Run the AI service stack:

```bash
cd ../../ai-service
docker compose up --build
```

This starts:

```text
requirements-ai-service  FastAPI on port 8001
requirements-ollama      Ollama on port 11434
requirements-ollama-models one-time model pull helper
```

The model helper downloads:

```text
llama3.2:3b
nomic-embed-text
```

The models are stored in the Docker volume:

```text
ollama-data
```

The first run can take a while because it downloads local LLM files.

The container uses:

```text
DATABASE_URL=postgresql://requirements:requirements@host.docker.internal:5433/requirements
OLLAMA_BASE_URL=http://ollama:11434
```

If you already have Ollama installed on the host and do not want the Docker Ollama service, change:

```text
OLLAMA_BASE_URL=http://host.docker.internal:11434
```

and make sure these host commands have been run:

```bash
ollama pull llama3.2:3b
ollama pull nomic-embed-text
```

## Docker Setup From Scratch

For a teammate starting fresh:

```bash
cd Backend/requirementmanagement
docker compose -f local-db.yml up -d

cd ../../ai-service
docker compose up --build
```

Test health:

```bash
curl http://localhost:8001/health
```

Healthy output should include:

```json
{
  "status": "ok",
  "ollama": {
    "chat_model_available": true,
    "embedding_model_available": true
  }
}
```

If `status` is `degraded`, read the `database` and `ollama` blocks first. The
most common causes are Postgres not running, Liquibase migrations not run, or
Ollama models still downloading.

Ingest artifacts for a project:

```bash
curl -X POST http://localhost:8001/api/projects/<project_id>/ingest/artifacts
```

For the hackathon single-project setup, the AI service can auto-use the only project:

```bash
curl -X POST http://localhost:8001/api/ingest/artifacts
```

Search indexed project context:

```bash
curl -X POST http://localhost:8001/api/projects/<project_id>/search \
  -H "Content-Type: application/json" \
  -d '{"query":"login timeout behavior","top_k":5}'
```

Ask the project AI:

```bash
curl -X POST http://localhost:8001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Which artifacts mention login timeout?","top_k":5}'
```

## Troubleshooting `/api/chat`

If `/api/chat` fails, check health first:

```bash
curl http://localhost:8001/health
```

If health says `database.ok` is false:

```bash
cd ../Backend/requirementmanagement
docker compose up --build
```

The backend must run at least once so Liquibase creates:

```text
vector extension
ai_documents
ai_chunks
ai_embeddings
```

If health says `ollama.ok` is false:

```bash
cd ../../ai-service
docker compose up --build
```

Wait for `requirements-ollama-models` to finish pulling:

```text
llama3.2:3b
nomic-embed-text
```

Check AI logs:

```bash
docker logs requirements-ai-service --tail 100
docker logs requirements-ollama --tail 100
docker logs requirements-ollama-models --tail 100
```

Common clear errors:

```text
No project exists in the database.
```

Start the backend and make sure seed/project data exists.

```text
Database error: relation "ai_embeddings" does not exist
```

Backend Liquibase migrations have not run yet.

```text
Ollama error: ...
```

Ollama is not ready or the model download is not complete.

```text
Invalid HTTP request received.
```

This is usually Postman using `https://localhost:8001` instead of
`http://localhost:8001`, or sending a malformed request.

```text
422 Unprocessable Entity
```

FastAPI received the request, but the JSON body does not match the endpoint.
For `/api/chat`, use:

```json
{
  "message": "hello",
  "top_k": 5
}
```

Use Postman Body -> raw -> JSON and set:

```text
Content-Type: application/json
```

```text
Backend can call AI when running locally, but not from Docker.
```

If Spring Boot runs directly on the host, this works:

```text
http://localhost:8001/api
```

If Spring Boot runs inside Docker and AI runs on the host, use:

```text
http://host.docker.internal:8001/api
```

If Spring Boot and AI run in the same Docker network, use the AI service name:

```text
http://ai-service:8001/api
```

The service expects:

```text
DATABASE_URL=postgresql://requirements:requirements@localhost:5433/requirements
OLLAMA_BASE_URL=http://localhost:11434
AI_CHAT_MODEL=llama3.2:3b
AI_EMBEDDING_MODEL=nomic-embed-text
AI_EMBEDDING_DIMENSIONS=768
```
