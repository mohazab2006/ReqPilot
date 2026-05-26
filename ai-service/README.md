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

- `POST /api/projects/{project_id}/chat`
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

Make sure Ollama is running on the host:

```bash
ollama pull llama3.2:3b
ollama pull nomic-embed-text
```

Run the AI service with Docker:

```bash
cd ../../ai-service
docker compose up --build
```

The container uses:

```text
DATABASE_URL=postgresql://requirements:requirements@host.docker.internal:5433/requirements
OLLAMA_BASE_URL=http://host.docker.internal:11434
```

Test health:

```bash
curl http://localhost:8001/health
```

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
curl -X POST http://localhost:8001/api/projects/<project_id>/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Which artifacts mention login timeout?","top_k":5}'
```

Hackathon single-project shortcut:

```bash
curl -X POST http://localhost:8001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Which artifacts mention login timeout?","top_k":5}'
```

The service expects:

```text
DATABASE_URL=postgresql://requirements:requirements@localhost:5433/requirements
OLLAMA_BASE_URL=http://localhost:11434
AI_CHAT_MODEL=llama3.2:3b
AI_EMBEDDING_MODEL=nomic-embed-text
AI_EMBEDDING_DIMENSIONS=768
```
