# Frontend Phases

This file breaks frontend work into phases that can be built and tested without guessing what the backend has finished.

## Phase 1: App Shell and Home

Status: done

Completed:

- login screen
- authenticated app shell
- sidebar navigation
- Home page
- AI chat UI
- empty states
- loading states
- protected route auth check
- generic product branding

Backend needed:

- none for layout
- AI endpoints for real chat and sync

Routes:

```text
/login
/workspace
/dashboard
/artifacts
/artifact-types
/relationships
```

## Phase 2: AI Integration

Status: done

Completed:

- send chat questions to Spring Boot
- sync AI context from Home/chat
- show loading/error states
- show no-context answers cleanly
- quick actions submit directly
- Home AI context metric updates after sync
- ingestion wrapper supports boolean or JSON responses

Frontend calls:

```http
POST /aiintegration/askai/{question}
POST /aiintegration/ingest/artifacts
```

Backend forwards to AI service:

```http
POST /api/chat
POST /api/ingest/artifacts
```

Still useful later:

- backend should return full ingestion result instead of only `true` or `false`
- when backend returns full ingestion JSON, frontend can distinguish `Ready` from `Empty` using indexed counts

## Phase 3: Artifact Types

Status: done

Completed:

- artifact type list
- empty state
- loading state
- create/edit/delete UI shells
- backend read endpoint integration
- local-only create/edit/delete draft behavior until mutation endpoints exist

Frontend calls now:

```http
GET /artifactmanagement/artifacttype/all
```

Backend needed next:

```http
GET /artifactmanagement/artifacttype/{artifactTypeId}
POST /artifactmanagement/artifacttype
PUT /artifactmanagement/artifacttype/{artifactTypeId}
DELETE /artifactmanagement/artifacttype/{artifactTypeId}
POST /artifactmanagement/artifacttype/{artifactTypeId}/fields
PUT /artifactmanagement/artifacttype/{artifactTypeId}/fields/{fieldId}
DELETE /artifactmanagement/artifacttype/{artifactTypeId}/fields/{fieldId}
```

Use cases:

```text
UC-01, UC-06, UC-07, UC-08, UC-15, UC-17, UC-18, UC-19
```

## Phase 4: Artifacts

Status: done for frontend shell, backend endpoints mostly TODO

Completed:

- artifact list page
- search/filter UI
- detail panel
- create artifact modal
- edit artifact modal
- delete confirmation UI
- empty state
- loading state
- backend read/write wrappers
- response normalization for early backend DTO changes
- local draft behavior when backend persistence is not ready

Frontend should call:

```http
GET /artifactmanagement/artifact/all
GET /artifactmanagement/artifact/{artifactId}
POST /artifactmanagement/artifact
PUT /artifactmanagement/artifact/{artifactId}
DELETE /artifactmanagement/artifact/{artifactId}
GET /artifactmanagement/artifact/all/titles
```

Current frontend behavior:

- starts blank
- tries backend artifact list
- shows empty state if backend route is not ready
- create/edit/delete update the local register view immediately
- create/edit/delete also attempt Spring Boot calls when routes are available

Use cases:

```text
UC-02, UC-03, UC-04, UC-05, UC-14, UC-16
```

## Phase 5: Relationships

Status: done for frontend shell, backend endpoints needed

Completed:

- relationship page
- empty state
- relationship creation modal
- searchable target artifact dropdown
- relationship type select
- preview text
- relationship loading/error states
- relationship search
- relationship delete confirmation UI
- backend wrappers with local fallback behavior

Frontend should call:

```http
GET /artifactmanagement/relationship/artifact/{artifactId}
POST /artifactmanagement/relationship
DELETE /artifactmanagement/relationship/{relationshipId}
GET /artifactmanagement/relationshiptype/all
```

Use cases:

```text
UC-09, UC-010, UC-011
```

## Phase 6: Connect Real Backend Data

Status: prepared on frontend, waiting for backend routes

Completed:

- dashboard reads artifacts, artifact types, and relationships through API wrappers
- dashboard starts blank instead of using mock metrics
- artifact create/edit/delete already attempts Spring Boot calls
- relationship create/delete already attempts Spring Boot calls
- API normalization protects the UI from early DTO naming changes

Remaining after backend routes are done:

- replace local-only create/edit behavior with backend calls
- reload artifact list after create/edit/delete
- show backend validation errors inline
- make Home metrics calculate from real backend data
- sync AI context after artifact changes

Backend needed:

- artifact list/detail/create/edit/delete routes
- relationship list/create/delete routes
- artifact type mutation routes
- response DTOs that match `Documentation/Integration.md`

## Phase 7: UX Hardening

Status: done

Completed:

- mobile layout checks
- long title wrapping
- disabled states
- empty/error/loading states on every route
- keyboard navigation for relationship autocomplete
- consistent validation copy
- test full flow with backend and AI service running
- responsive dashboard layout
- responsive relationship rows
- mobile-safe floating assistant sizing
- overflow handling for long artifact and relationship text

## Phase 8: Frontend Dockerization

Status: needed

Frontend tasks:

- add `frontend/Dockerfile`
- add `frontend/.dockerignore`
- support `NEXT_PUBLIC_BACKEND_URL` in container builds
- expose the frontend on port `3000`
- document local Docker commands
- later connect frontend into the root Docker Compose stack

Expected commands:

```bash
docker build -t requirement-manager-frontend ./frontend
docker run --rm -p 3000:3000 \
  -e NEXT_PUBLIC_BACKEND_URL=http://localhost:8080 \
  requirement-manager-frontend
```

Future full-stack compose shape:

```text
frontend -> backend -> postgres
backend -> ai-service
ai-service -> ollama + postgres
```

## Minimal Working Product

The product feels working when these are complete:

```text
1. User logs in
2. User lands on Home
3. User asks AI a project question
4. User syncs AI context
5. User views artifact types from backend
6. User views artifacts from backend
7. User creates/edits/deletes an artifact through backend
8. User creates a relationship through backend
9. Teammates can run frontend/backend/AI services with Docker
```

After that, AI QA features are extra.
