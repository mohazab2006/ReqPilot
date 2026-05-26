# Backend Endpoint Contract

This contract lists the Spring Boot endpoints the frontend expects. The frontend calls Spring Boot only. Spring Boot owns auth, permissions, project scoping, and database writes.

Local backend base URL:

```text
http://localhost:8080
```

Frontend configuration:

```text
NEXT_PUBLIC_BACKEND_URL=http://localhost:8080
```

## Browser CORS Requirement

The frontend runs on:

```text
http://localhost:3000
```

Spring Boot must allow browser requests from that origin during local
development. If CORS is missing, curl/Postman can work while the frontend shows
blank data or `Failed to fetch`.

Minimum local CORS expectation:

```text
Allowed origin: http://localhost:3000
Allowed methods: GET, POST, PUT, DELETE, OPTIONS
Allowed headers: Content-Type, Authorization
```

## Backend-to-AI URL Requirement

Spring Boot forwards AI requests to FastAPI.

When Spring Boot runs locally with `bootRun`, this works:

```text
http://localhost:8001/api
```

When Spring Boot runs inside Docker, `localhost` means the backend container,
not the host machine. In that case use one of these:

```text
http://host.docker.internal:8001/api
```

or, if both services are on the same Docker network:

```text
http://ai-service:8001/api
```

The AI base URL should ideally be configurable with an environment variable
instead of hardcoded.

## Current Working Endpoints

These are already wired and tested:

```http
POST /aiintegration/askai/{question}
POST /aiintegration/ingest/artifacts
GET /artifactmanagement/artifacttype/all
```

## Priority 1: Artifacts

These unblock the main artifact register and AI usefulness.

### List Artifacts

```http
GET /artifactmanagement/artifact/all
```

Expected response:

```json
[
  {
    "id": "artifact uuid",
    "key": "REQ-001",
    "title": "User login timeout",
    "type": "Requirement",
    "priority": "High",
    "status": "Draft",
    "owner": "Project Manager",
    "changed": "2026-05-26T12:00:00Z",
    "description": "Users are logged out after inactivity."
  }
]
```

Accepted frontend aliases:

```text
key can also be artifactNumber or artifact_number
title can also be name
type can also be artifactType.name or artifact_type.name
changed can also be updatedAt, updated_at, createdAt, or created_at
```

### Get Artifact

```http
GET /artifactmanagement/artifact/{artifactId}
```

Expected response:

```json
{
  "id": "artifact uuid",
  "key": "REQ-001",
  "title": "User login timeout",
  "type": "Requirement",
  "priority": "High",
  "status": "Draft",
  "owner": "Project Manager",
  "changed": "2026-05-26T12:00:00Z",
  "description": "Users are logged out after inactivity."
}
```

### Create Artifact

```http
POST /artifactmanagement/artifact
Content-Type: application/json
```

Frontend currently sends:

```json
{
  "id": "frontend-generated uuid",
  "key": "NEW",
  "title": "User login timeout",
  "type": "Requirement",
  "priority": "High",
  "status": "Draft",
  "owner": "Project Manager",
  "changed": "Just now",
  "description": "Users are logged out after inactivity."
}
```

Recommended response:

```json
{
  "id": "artifact uuid",
  "key": "REQ-001"
}
```

### Update Artifact

```http
PUT /artifactmanagement/artifact/{artifactId}
Content-Type: application/json
```

Frontend sends the same shape as create.

Recommended response:

```json
{
  "id": "artifact uuid"
}
```

### Delete Artifact

```http
DELETE /artifactmanagement/artifact/{artifactId}
```

Recommended response:

```json
{
  "id": "artifact uuid"
}
```

## Priority 2: Relationships

These unblock UC-09, UC-010, and UC-011.

### List Relationships

The frontend dashboard currently tries this for all relationships:

```http
GET /artifactmanagement/relationship/artifact/all
```

The artifact-specific route should also exist:

```http
GET /artifactmanagement/relationship/artifact/{artifactId}
```

Expected response:

```json
[
  {
    "id": "relationship uuid",
    "sourceArtifactId": "source artifact uuid",
    "targetArtifactId": "target artifact uuid",
    "sourceKey": "REQ-001",
    "sourceTitle": "User login timeout",
    "type": "verifies",
    "targetKey": "TEST-004",
    "targetTitle": "Login timeout test",
    "createdBy": "Project Manager"
  }
]
```

Accepted frontend aliases:

```text
sourceArtifactId can also be source_artifact_id
targetArtifactId can also be target_artifact_id
type can also be relationshipType or relationship_type.name
source artifact data can be nested as sourceArtifact or source_artifact
target artifact data can be nested as targetArtifact or target_artifact
```

### Create Relationship

```http
POST /artifactmanagement/relationship
Content-Type: application/json
```

Frontend sends:

```json
{
  "sourceArtifactId": "source artifact uuid",
  "targetArtifactId": "target artifact uuid",
  "relationshipType": "verifies"
}
```

Recommended response:

```json
{
  "id": "relationship uuid"
}
```

### Delete Relationship

```http
DELETE /artifactmanagement/relationship/{relationshipId}
```

Recommended response:

```json
{
  "id": "relationship uuid"
}
```

### List Relationship Types

```http
GET /artifactmanagement/relationshiptype/all
```

Either response shape is fine:

```json
["verifies", "depends_on", "duplicates", "blocks", "relates_to"]
```

or:

```json
[
  { "id": "uuid", "name": "verifies" },
  { "id": "uuid", "name": "depends_on" }
]
```

## Priority 3: Artifact Types

Already working:

```http
GET /artifactmanagement/artifacttype/all
```

Expected response:

```json
[
  {
    "id": "artifact type uuid",
    "name": "Requirement",
    "prefix": "REQ",
    "systemType": true,
    "createdAt": "2026-05-26T12:00:00Z"
  }
]
```

Nice to have after artifacts/relationships:

```http
POST /artifactmanagement/artifacttype
PUT /artifactmanagement/artifacttype/{artifactTypeId}
DELETE /artifactmanagement/artifacttype/{artifactTypeId}
```

## AI Endpoints

Frontend calls Spring Boot:

```http
POST /aiintegration/askai/{question}
POST /aiintegration/ingest/artifacts
```

Spring Boot forwards to FastAPI:

```http
POST http://localhost:8001/api/chat
POST http://localhost:8001/api/ingest/artifacts
```

For chat, Spring Boot should send:

```json
{
  "message": "user question",
  "top_k": 5
}
```

FastAPI chat response:

```json
{
  "status": "ok",
  "project_id": "project uuid",
  "message": "user question",
  "answer": "AI answer",
  "sources": []
}
```

Current Spring Boot behavior for ingestion returns:

```text
true
```

Recommended future behavior is to return the FastAPI JSON:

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

## Frontend Behavior Until Backend Is Ready

The frontend already has local fallback behavior:

```text
Artifact create/edit/delete updates the local UI if backend route fails.
Relationship create/delete updates the local UI if backend route fails.
Dashboard starts blank if backend routes return no data.
AI works but says it has no context until artifacts exist and are synced.
```

Once backend routes are implemented, the frontend can remove the local fallback wording and reload real DB data after each mutation.
