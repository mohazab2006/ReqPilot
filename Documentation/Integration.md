# Frontend, Backend, and AI Integration

This file documents how the frontend should talk to Spring Boot, and how Spring Boot should talk to the FastAPI AI service.

## Rule

The frontend calls Spring Boot only.

```text
Frontend -> Spring Boot -> FastAPI AI service
```

The frontend should not call FastAPI directly.

## Local URLs

```text
Frontend:    http://localhost:3000
Spring Boot: http://localhost:8080
AI service:  http://localhost:8001
```

The frontend backend URL is controlled by:

```text
NEXT_PUBLIC_BACKEND_URL=http://localhost:8080
```

If this variable is not set, the frontend uses `http://localhost:8080`.

## AI Chat

Frontend calls:

```http
POST /aiintegration/askai/{question}
```

Example:

```http
POST http://localhost:8080/aiintegration/askai/What%20artifacts%20need%20review%3F
```

Spring Boot forwards to FastAPI:

```http
POST http://localhost:8001/api/chat
```

Body Spring Boot sends to FastAPI:

```json
{
  "message": "What artifacts need review?",
  "top_k": 5
}
```

FastAPI response shape:

```json
{
  "status": "ok",
  "project_id": "project uuid",
  "message": "What artifacts need review?",
  "answer": "I could not find enough project context to answer that.",
  "sources": []
}
```

Current frontend behavior:

- Sends user message through Spring Boot.
- Displays `answer`.
- Accepts either JSON response or plain text response.

Current Spring Boot status:

- Implemented: `POST /aiintegration/askai/{question}`
- Spring Boot sends `{ "message": question, "top_k": 5 }` to FastAPI.
- Good enough for the frontend now.

## AI Artifact Ingestion

Frontend calls:

```http
POST /aiintegration/ingest/artifacts
```

Example:

```http
POST http://localhost:8080/aiintegration/ingest/artifacts
```

Spring Boot forwards to FastAPI:

```http
POST http://localhost:8001/api/ingest/artifacts
```

FastAPI response shape:

```json
{
  "status": "ok",
  "project_id": "project uuid",
  "artifacts_found": 0,
  "documents_indexed": 0,
  "chunks_indexed": 0,
  "embedding_model": "nomic-embed-text"
}
```

Current Spring Boot behavior:

- Returns `true` if the FastAPI request succeeds.
- Returns `false` if the FastAPI request fails.

Recommended future Spring Boot behavior:

- Return the FastAPI ingestion JSON instead of only `true` or `false`.
- This lets the frontend show `Ready`, `Empty`, or `Error` accurately.

## Artifact Types

Frontend calls:

```http
GET /artifactmanagement/artifacttype/all
```

Example:

```http
GET http://localhost:8080/artifactmanagement/artifacttype/all
```

Expected response:

```json
[
  {
    "name": "Requirement",
    "prefix": "REQ",
    "systemType": true,
    "createdAt": "2026-05-26T12:00:00Z"
  }
]
```

Current frontend behavior:

- Uses this real endpoint.
- If backend is unavailable, shows an empty artifact type table.
- No fake fallback data is shown.

Current Spring Boot status:

- Implemented and wired: `GET /artifactmanagement/artifacttype/all`

## Artifact List

Frontend page exists:

```text
/artifacts
```

Backend controller currently has TODO endpoints for artifacts.

Recommended endpoint:

```http
GET /artifactmanagement/artifact/all
```

Recommended response:

```json
[
  {
    "id": "artifact uuid",
    "key": "REQ-001",
    "title": "User login requirement",
    "type": "Requirement",
    "priority": "High",
    "status": "Draft",
    "owner": "Project Manager",
    "changed": "2026-05-26T12:00:00Z",
    "description": "Requirement text goes here."
  }
]
```

Current frontend behavior:

- Starts with zero artifacts.
- Shows an empty state.
- Local create/edit works only in memory until backend endpoints are connected.

Current Spring Boot status:

- Missing: `GET /artifactmanagement/artifact/all`
- Existing but TODO-only: `GET /artifactmanagement/artifact/all/type/{artifactType}`
- Existing but TODO-only: `GET /artifactmanagement/artifact/all/titles`

## Artifact Detail

Recommended endpoint:

```http
GET /artifactmanagement/artifact/{artifactId}
```

Recommended response:

```json
{
  "id": "artifact uuid",
  "key": "REQ-001",
  "title": "User login requirement",
  "type": "Requirement",
  "priority": "High",
  "status": "Draft",
  "owner": "Project Manager",
  "changed": "2026-05-26T12:00:00Z",
  "description": "Requirement text goes here."
}
```

Current Spring Boot status:

- Existing route but TODO-only: `GET /artifactmanagement/artifact/{artifactId}`
- Current placeholder returns `UUID`, but frontend needs an artifact detail DTO.

## Create Artifact

Recommended endpoint:

```http
POST /artifactmanagement/artifact
```

Recommended request:

```json
{
  "title": "User login requirement",
  "type": "Requirement",
  "priority": "High",
  "status": "Draft",
  "owner": "Project Manager",
  "description": "Requirement text goes here."
}
```

Current Spring Boot status:

- Existing route but TODO-only: `POST /artifactmanagement/artifact`
- Current placeholder has no request body yet.

Recommended response:

```json
{
  "id": "artifact uuid",
  "key": "REQ-001"
}
```

## Edit Artifact

Recommended endpoint:

```http
PUT /artifactmanagement/artifact/{artifactId}
```

Recommended request:

```json
{
  "title": "Updated title",
  "priority": "Medium",
  "status": "In Review",
  "owner": "Project Manager",
  "description": "Updated requirement text."
}
```

Current Spring Boot status:

- Existing route but TODO-only: `PUT /artifactmanagement/artifact/{artifactId}`
- Current placeholder has no request body yet.

Recommended response:

```json
{
  "id": "artifact uuid"
}
```

## Delete Artifact

Recommended endpoint:

```http
DELETE /artifactmanagement/artifact/{artifactId}
```

Recommended response:

```json
{
  "id": "artifact uuid"
}
```

Current Spring Boot status:

- Existing route but TODO-only: `DELETE /artifactmanagement/artifact/{artifactId}`

## Relationships

Frontend page exists:

```text
/relationships
```

Recommended list endpoint:

```http
GET /artifactmanagement/relationship/artifact/{artifactId}
```

Recommended create endpoint:

```http
POST /artifactmanagement/relationship
```

Recommended create request:

```json
{
  "sourceArtifactId": "source uuid",
  "targetArtifactId": "target uuid",
  "relationshipType": "verifies"
}
```

Recommended delete endpoint:

```http
DELETE /artifactmanagement/relationship/{relationshipId}
```

## Relationship Types

Recommended endpoint:

```http
GET /artifactmanagement/relationshiptype/all
```

Recommended response:

```json
[
  {
    "id": "relationship type uuid",
    "name": "verifies"
  },
  {
    "id": "relationship type uuid",
    "name": "depends_on"
  }
]
```

Current Spring Boot status:

- Missing: relationship list endpoint.
- Missing: relationship create endpoint.
- Missing: relationship delete endpoint.
- Missing: relationship type list endpoint.

Recommended response:

```json
{
  "id": "relationship uuid"
}
```

## Current Frontend Integration Status

```text
AI chat:              wired to Spring Boot
AI ingestion:         wired to Spring Boot
Artifact types:       wired to Spring Boot
Artifact list:        waiting for backend endpoint
Artifact detail:      waiting for backend endpoint
Artifact create/edit: tries Spring Boot, falls back to local draft UI
Relationships:        tries Spring Boot, falls back to local traceability UI
```

## Testing With curl

AI chat through Spring Boot:

```bash
curl -X POST "http://localhost:8080/aiintegration/askai/hello"
```

AI ingestion through Spring Boot:

```bash
curl -X POST "http://localhost:8080/aiintegration/ingest/artifacts"
```

Artifact types:

```bash
curl "http://localhost:8080/artifactmanagement/artifacttype/all"
```

AI service directly, only for debugging:

```bash
curl -X POST "http://localhost:8001/api/chat" \
  -H "Content-Type: application/json" \
  -d '{"message":"hello","top_k":5}'
```
