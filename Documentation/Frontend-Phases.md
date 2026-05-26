# Frontend Phases

This file breaks frontend work into phases that can be built and tested without guessing what the backend has finished.

## Phase 1: App Shell and Home

Status: mostly done

Frontend can finish:

- login screen
- authenticated app shell
- sidebar navigation
- Home page
- AI chat UI
- empty states
- loading states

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

Status: wired

Frontend can finish:

- send chat questions to Spring Boot
- sync AI context from Home/chat
- show loading/error states
- show no-context answers cleanly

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
- frontend can then show `Not synced`, `Syncing`, `Ready`, `Empty`, or `Error`

## Phase 3: Artifact Types

Status: real read endpoint exists

Frontend can finish:

- artifact type list
- empty state
- loading state
- create/edit/delete UI shells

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

Status: UI exists, backend endpoints mostly TODO

Frontend can finish now:

- artifact list page
- search/filter UI
- detail panel
- create artifact modal
- edit artifact modal
- delete confirmation UI
- empty state
- loading state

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
- create/edit is local-only until backend routes are ready

Use cases:

```text
UC-02, UC-03, UC-04, UC-05, UC-14, UC-16
```

## Phase 5: Relationships

Status: UI exists, backend endpoints needed

Frontend can finish now:

- relationship page
- empty state
- relationship creation modal
- searchable target artifact dropdown
- relationship type select
- preview text

Frontend should call:

```http
GET /artifactmanagement/artifactrelationship/all
GET /artifactmanagement/artifactrelationship/artifact/{artifactId}
POST /artifactmanagement/artifactrelationship
DELETE /artifactmanagement/artifactrelationship/{relationshipId}
```

Use cases:

```text
UC-09, UC-010, UC-011
```

## Phase 6: Connect Real Backend Data

Status: next major integration phase

Frontend tasks:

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

Status: final polish

Frontend tasks:

- mobile layout checks
- long title wrapping
- disabled states
- empty/error/loading states on every route
- keyboard navigation for relationship autocomplete
- consistent validation copy
- test full flow with backend and AI service running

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
```

After that, AI QA features are extra.
